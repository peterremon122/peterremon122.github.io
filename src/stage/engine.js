/* ==========================================================================
   STAGE ENGINE
   One transparent, fixed, full-viewport WebGL canvas shared by every scene.
   Each <SceneAnchor> in the DOM registers a rectangle; the engine renders that
   anchor's scene into a scissored viewport that may bleed *beyond* the layout
   box — so objects overlap typography and grid lines and there is never a
   rectangular canvas edge. Rendering only runs while an anchor is on screen.
   ========================================================================== */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { clamp, damp } from './kit.js';
import { SCENE_LOADERS } from './scenes/index.js';

const sceneModules = new Map();
function loadSceneModule(key) {
  if (!sceneModules.has(key)) sceneModules.set(key, SCENE_LOADERS[key]());
  return sceneModules.get(key);
}

export function webglSupported() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

export function createEngine(canvas, { reducedMotion = false, onContextLost, onContextRestored } = {}) {
  const mobileQuery = window.matchMedia('(max-width: 700px)');
  const renderer = new THREE.WebGLRenderer({
    canvas, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x000000, 0);
  renderer.autoClear = false;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = false; // soft contact shadows are painted (see kit.blobShadow) — cheaper and cleaner on paper

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const env = pmrem.fromScene(envScene, 0.04).texture;
  envScene.dispose?.();
  pmrem.dispose();

  const reduced = () => reducedMotion;
  let dprCap = mobileQuery.matches ? 1.25 : 1.75;
  let dpr = Math.min(window.devicePixelRatio || 1, dprCap);
  let width = 0; let height = 0;

  const anchors = new Set();
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, cx: -1e4, cy: -1e4 };
  let raf = 0; let last = 0; let time = 0; let dirty = true; let disposed = false; let lost = false;
  let slowFrames = 0; let fastFrames = 0;

  function needsLoop() {
    if (disposed || lost || document.hidden) return false;
    for (const a of anchors) if (a.visible) return true;
    return false;
  }
  function wake() { if (!raf && needsLoop()) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function invalidate() { dirty = true; wake(); }

  function resizeIfNeeded() {
    const w = Math.floor(canvas.clientWidth); const h = Math.floor(canvas.clientHeight);
    if (w !== width || h !== height) {
      width = w; height = h; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); dirty = true;
    }
  }
  function setDpr(next) {
    dpr = next; renderer.setPixelRatio(dpr); renderer.setSize(width, height, false); dirty = true;
  }

  const projVec = new THREE.Vector3();

  function renderAnchor(a, dt, vw, vh, snap) {
    const rect = a.el.getBoundingClientRect();
    const [bt, br, bb, bl] = a.bleed;
    const vpx = rect.left - rect.width * bl; const vpy = rect.top - rect.height * bt;
    const vpw = rect.width * (1 + bl + br); const vph = rect.height * (1 + bt + bb);
    if (rect.width < 2 || rect.height < 2) return;
    if (vpx > vw || vpy > vh || vpx + vpw < 0 || vpy + vph < 0) { a.onscreen = false; return; }
    a.onscreen = true;

    const sc = a.instance; if (!sc) return;
    const cxc = rect.left - vpx + rect.width / 2; const cyc = rect.top - vpy + rect.height / 2;
    const local = {
      x: clamp(((pointer.cx - (rect.left + rect.width / 2)) / (rect.width / 2)), -1.6, 1.6),
      y: clamp(((pointer.cy - (rect.top + rect.height / 2)) / (rect.height / 2)), -1.6, 1.6),
    };
    const ctx = {
      t: reduced() ? 0 : time, dt: snap ? 1 : dt, snap, reduced: reduced(), mobile: mobileQuery.matches,
      aspect: vpw / vph, contentW: rect.width / vpw, contentH: rect.height / vph,
      pointer: { x: pointer.x, y: pointer.y }, local,
      sIn: clamp((vh - rect.top) / (vh * 0.75)),
      sOut: clamp(-rect.top / Math.max(rect.height, 1)),
      sMid: clamp((vh - rect.top) / (vh + rect.height)),
      state: a.state, rect, vh,
    };
    sc.update(ctx);

    const cam = sc.camera;
    cam.aspect = vpw / vph;
    cam.setViewOffset(vpw, vph, vpw / 2 - cxc, vph / 2 - cyc, vpw, vph);
    cam.updateMatrixWorld();

    const gx = Math.round(vpx * dpr) / dpr; const gy = Math.round((vh - (vpy + vph)) * dpr) / dpr;
    renderer.setViewport(gx, gy, vpw, vph);
    const sx = Math.max(0, vpx); const sy = Math.max(0, vpy);
    const ex = Math.min(vw, vpx + vpw); const ey = Math.min(vh, vpy + vph);
    renderer.setScissor(sx, vh - ey, Math.max(0, ex - sx), Math.max(0, ey - sy));
    renderer.render(sc.scene, cam);

    if (a.labels.length && sc.labels) {
      sc.labels.forEach(({ name, object, offset }) => {
        const el = a.labels.find((l) => l.name === name); if (!el) return;
        projVec.setFromMatrixPosition(object.matrixWorld);
        if (offset) projVec.add(offset);
        projVec.project(cam);
        const x = (projVec.x * 0.5 + 0.5) * vpw + vpx - rect.left;
        const y = (-projVec.y * 0.5 + 0.5) * vph + vpy - rect.top;
        el.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        el.el.dataset.on = '1';
      });
    }
  }

  function frame(now) {
    raf = 0;
    if (!needsLoop()) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    resizeIfNeeded();

    const animating = !reduced();
    if (animating || dirty) {
      if (animating) {
        time += dt;
        pointer.x = damp(pointer.x, pointer.tx, 5, dt); pointer.y = damp(pointer.y, pointer.ty, 5, dt);
      }
      renderer.setScissorTest(false);
      renderer.clear();
      renderer.setScissorTest(true);
      const vw = width; const vh = height;
      anchors.forEach((a) => { if (a.visible && a.instance) renderAnchor(a, dt, vw, vh, !animating); });
      dirty = false;

      // adaptive quality: step the pixel ratio down on sustained slow frames, back up on fast ones
      if (animating) {
        if (dt > 0.034) { slowFrames += 1; fastFrames = 0; } else if (dt < 0.02) { fastFrames += 1; slowFrames = 0; }
        if (slowFrames > 45 && dpr > 1) { setDpr(Math.max(1, dpr - 0.25)); slowFrames = 0; }
        if (fastFrames > 240 && dpr < Math.min(window.devicePixelRatio || 1, dprCap)) { setDpr(Math.min(dprCap, dpr + 0.25)); fastFrames = 0; }
      }
    }
    // Reduced motion: draw on demand only (scroll / resize / state change) — no perpetual loop.
    if (animating && needsLoop()) raf = requestAnimationFrame(frame);
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const a = e.target.__anchor; if (!a) return;
      a.visible = e.isIntersecting;
      if (a.visible && !a.instance && !a.loading) build(a);
      if (!a.visible && a.labels.length) a.labels.forEach((l) => { l.el.dataset.on = '0'; });
    });
    invalidate();
  }, { rootMargin: '35% 0px 35% 0px' });

  async function build(a) {
    a.loading = true;
    const buildToken = ++a.buildToken;
    try {
      const mod = await loadSceneModule(a.key);
      if (a.dead || lost || disposed || a.buildToken !== buildToken) return;
      const instance = await mod.default({
        THREE, env, mobile: mobileQuery.matches, reduced: reduced(), options: a.options || {},
        onProgress: () => invalidate(),
      });
      if (a.dead || lost || disposed || a.buildToken !== buildToken) { instance.dispose(); return; }
      instance.scene.environment = env;
      instance.scene.environmentIntensity = instance.envIntensity ?? 0.55;
      a.instance = instance; a.loading = false;
      if (a.pendingState) instance.setState?.(a.state);
      a.onStatus?.('ready');
      invalidate();
    } catch (error) {
      a.loading = false;
      console.warn(`Stage scene "${a.key}" could not be created`, error);
      a.onStatus?.('fallback');
    }
  }

  function register(el, key, config = {}) {
    const a = {
      el, key, bleed: config.bleed || [0, 0, 0, 0], options: config.options, onStatus: config.onStatus,
      state: config.state || {}, visible: false, onscreen: false, instance: null, loading: false, dead: false,
      pendingState: true, buildToken: 0,
      labels: Array.from(el.querySelectorAll('[data-scene-label]')).map((n) => ({ name: n.dataset.sceneLabel, el: n })),
    };
    el.__anchor = a; anchors.add(a); io.observe(el);
    return {
      setState(next) { a.state = next; a.instance?.setState?.(next); invalidate(); },
      unregister() {
        a.dead = true; a.buildToken += 1; anchors.delete(a); io.unobserve(el); delete el.__anchor;
        a.instance?.dispose(); a.instance = null; invalidate();
      },
    };
  }

  const onMove = (e) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1; pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    pointer.cx = e.clientX; pointer.cy = e.clientY; if (reduced()) return; wake();
  };
  const onScroll = () => invalidate();
  const onVisibility = () => { if (!document.hidden) invalidate(); };
  const onLost = (e) => {
    e.preventDefault();
    lost = true;
    cancelAnimationFrame(raf);
    raf = 0;
    anchors.forEach((a) => {
      a.buildToken += 1;
      a.instance?.dispose();
      a.instance = null;
      a.loading = false;
      a.onStatus?.('fallback');
    });
    onContextLost?.();
  };
  const onRestored = () => {
    if (disposed) return;
    lost = false;
    renderer.resetState?.();
    document.documentElement.dataset.webgl = 'on';
    onContextRestored?.();
    anchors.forEach((a) => {
      if (a.visible && !a.instance && !a.loading) build(a);
    });
    invalidate();
  };
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);

  function dispose() {
    disposed = true; cancelAnimationFrame(raf);
    window.removeEventListener('pointermove', onMove); window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll); document.removeEventListener('visibilitychange', onVisibility);
    canvas.removeEventListener('webglcontextlost', onLost);
    canvas.removeEventListener('webglcontextrestored', onRestored);
    anchors.forEach((a) => a.instance?.dispose()); anchors.clear(); io.disconnect();
    env.dispose(); renderer.dispose();
  }

  return { register, dispose, invalidate };
}
