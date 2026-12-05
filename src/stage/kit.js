/* ==========================================================================
   Shared 3D language: palette, materials, lighting, helpers.
   Every scene builds from this kit so they read as one world.
   ========================================================================== */
import * as THREE from 'three';

export const C = {
  ink: 0x16191c,
  navy: 0x0b2233,
  deep: 0x12303f,
  steel: 0x4d6a7a,
  cyan: 0x14a3c7,
  cyanDeep: 0x0b6a86,
  lum: 0x5cd6f2,
  ice: 0xcdeef6,
  vermilion: 0xd9472b,
  paper: 0xf1ecdf,
  bone: 0xe6dfcd,
  bright: 0xf8f5ed,
  oak: 0xcaa675,
  walnut: 0x6b4a33,
  darkWalnut: 0x40301f,
  charcoal: 0x24272a,
};

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = {
  out: (t) => 1 - Math.pow(1 - t, 3),
  io: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
};
/** Frame-rate independent damping. `snap` jumps straight to target (reduced motion). */
export function damp(current, target, lambda, dt, snap = false) {
  if (snap) return target;
  return lerp(current, target, 1 - Math.exp(-lambda * dt));
}
/** progress of t within [a,b] */
export const seg = (t, a, b) => clamp((t - a) / (b - a));

/* ---- textures ------------------------------------------------------------ */
let glowTex; let dotTex;
export function glowTexture() {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c); glowTex.colorSpace = THREE.SRGBColorSpace; glowTex.userData.shared = true;
  return glowTex;
}
export function dotTexture() {
  if (dotTex) return dotTex;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 32, 28, 0, Math.PI * 2); g.fill();
  dotTex = new THREE.CanvasTexture(c); dotTex.colorSpace = THREE.SRGBColorSpace; dotTex.userData.shared = true;
  return dotTex;
}

/* ---- materials ----------------------------------------------------------- */
export function createMaterials() {
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.2, ...o });
  return {
    navy: std(0x10293a, { metalness: 0.55, roughness: 0.3 }),
    ink: std(C.ink, { metalness: 0.65, roughness: 0.34 }),
    steel: std(C.steel, { metalness: 0.7, roughness: 0.3 }),
    paper: std(0xf4efe3, { roughness: 0.85, metalness: 0 }),
    bone: std(C.bone, { roughness: 0.8, metalness: 0 }),
    vermilion: std(C.vermilion, { roughness: 0.42, metalness: 0.1, emissive: 0x5a1206, emissiveIntensity: 0.3 }),
    cyan: new THREE.MeshBasicMaterial({ color: 0x1fb5da, toneMapped: false }),
    cyanSolid: std(C.cyan, { roughness: 0.3, metalness: 0.3, emissive: 0x0a6a86, emissiveIntensity: 0.55 }),
    glass: new THREE.MeshStandardMaterial({
      color: 0xbfeaf5, transparent: true, opacity: 0.3, roughness: 0.08, metalness: 0,
      depthWrite: false, side: THREE.DoubleSide,
    }),
    glassDeep: new THREE.MeshStandardMaterial({
      color: 0x7fc6dc, transparent: true, opacity: 0.2, roughness: 0.1, metalness: 0.1,
      depthWrite: false, side: THREE.DoubleSide,
    }),
    lineCyan: new THREE.LineBasicMaterial({ color: 0x0f94b8, transparent: true, opacity: 0.95 }),
    lineInk: new THREE.LineBasicMaterial({ color: 0x16191c, transparent: true, opacity: 0.5 }),
    lineFaint: new THREE.LineBasicMaterial({ color: 0x16191c, transparent: true, opacity: 0.2 }),
    lineVermilion: new THREE.LineBasicMaterial({ color: C.vermilion, transparent: true, opacity: 0.95 }),
    shadow: new THREE.ShadowMaterial({ color: 0x0b2233, opacity: 0.2 }),
  };
}

/* ---- lighting ------------------------------------------------------------ */
export function addLights(scene, { shadow = false, shadowSize = 1024, shadowArea = 6, target } = {}) {
  const hemi = new THREE.HemisphereLight(0xfff6e8, 0x6f9fb2, 1.05);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff1dc, 2.4);
  key.position.set(-3.4, 7.5, 4.2);
  if (shadow) {
    key.castShadow = true;
    key.shadow.mapSize.set(shadowSize, shadowSize);
    const s = shadowArea;
    Object.assign(key.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 22 });
    key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02; key.shadow.radius = 5;
  }
  scene.add(key);
  if (target) key.target = target;
  const rim = new THREE.DirectionalLight(0x8fdcf2, 1.5);
  rim.position.set(5, 2.5, -3.5);
  scene.add(rim);
  return { hemi, key, rim };
}

let blobTex;
function blobTexture() {
  if (blobTex) return blobTex;
  const n = 128; const c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d'); const img = g.createImageData(n, n);
  for (let y = 0; y < n; y += 1) {
    for (let x = 0; x < n; x += 1) {
      const u = (x / (n - 1)) * 2 - 1; const v = (y / (n - 1)) * 2 - 1;
      const d = Math.hypot(Math.max(0, Math.abs(u) - 0.42), Math.max(0, Math.abs(v) - 0.42)) / 0.58;
      const a = Math.pow(Math.max(0, 1 - d), 2.2);
      const i = (y * n + x) * 4; img.data[i] = 11; img.data[i + 1] = 34; img.data[i + 2] = 51; img.data[i + 3] = a * 255;
    }
  }
  g.putImageData(img, 0, 0);
  blobTex = new THREE.CanvasTexture(c); blobTex.colorSpace = THREE.SRGBColorSpace; blobTex.userData.shared = true;
  return blobTex;
}
/** A painted, soft contact shadow lying on the page plane. Scale + opacity encode height. */
export function blobShadow(w, d, opacity = 0.2) {
  const geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
    map: blobTexture(), transparent: true, opacity, depthWrite: false, toneMapped: false,
  }));
  m.userData = { w, d, opacity }; m.scale.set(w, 1, d); m.renderOrder = -2;
  return m;
}

/* ---- geometry helpers ---------------------------------------------------- */
export function box(w, h, d, mat, { cast = true, receive = false } = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = cast; m.receiveShadow = receive;
  return m;
}
export function edges(mesh, mat, threshold = 20) {
  const l = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, threshold), mat);
  mesh.add(l); return l;
}
export function lineFrom(points, mat, closed = false) {
  const g = new THREE.BufferGeometry().setFromPoints(points.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p))));
  return closed ? new THREE.LineLoop(g, mat) : new THREE.Line(g, mat);
}
export function segments(pairs, mat) {
  const pts = [];
  pairs.forEach(([a, b]) => { pts.push(new THREE.Vector3(...a), new THREE.Vector3(...b)); });
  return new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), mat);
}
export function circlePoints(r, n = 96, y = 0) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2; return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
  });
}

/** A glowing signal packet: solid core + soft halo that reads on a light page. */
export function createPacket(color = 0x1fb5da, halo = 0x3cc9ee, size = 0.07) {
  const g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.SphereGeometry(size, 16, 12), new THREE.MeshBasicMaterial({ color, toneMapped: false }));
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture(), color: halo, transparent: true, opacity: 0.55, depthWrite: false,
  }));
  sp.scale.setScalar(size * 7);
  g.add(core, sp);
  g.userData = { core, halo: sp };
  return g;
}
export function setPacketOpacity(p, o) {
  p.visible = o > 0.01; p.userData.halo.material.opacity = 0.55 * o;
  p.userData.core.material.transparent = true; p.userData.core.material.opacity = o;
}

/** Soft particles that sit in the scene as fine dimensional dust. */
export function createDust(count, spread, { size = 0.035, color = 0x0f94b8, opacity = 0.65 } = {}) {
  const pos = new Float32Array(count * 3); const seed = new Float32Array(count);
  for (let i = 0; i < count; i += 1) {
    pos[i * 3] = (Math.random() - 0.5) * spread[0];
    pos[i * 3 + 1] = (Math.random() - 0.5) * spread[1];
    pos[i * 3 + 2] = (Math.random() - 0.5) * spread[2];
    seed[i] = Math.random() * Math.PI * 2;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({
    size, color, map: dotTexture(), transparent: true, opacity, depthWrite: false, alphaTest: 0.02,
  }));
  pts.userData = { base: pos.slice(), seed };
  return pts;
}
export function driftDust(pts, t, amp = 0.05) {
  const { base, seed } = pts.userData; const a = pts.geometry.attributes.position;
  for (let i = 0; i < seed.length; i += 1) {
    a.array[i * 3] = base[i * 3] + Math.sin(t * 0.3 + seed[i]) * amp;
    a.array[i * 3 + 1] = base[i * 3 + 1] + Math.cos(t * 0.25 + seed[i] * 1.7) * amp;
  }
  a.needsUpdate = true;
}

/** Place a perspective camera so `width` x `height` world units fill the anchor's content box. */
export function frameCamera(camera, ctx, { dir, target, width, height, minDist = 0 }) {
  const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const fracW = Math.max(0.2, ctx.contentW); const fracH = Math.max(0.2, ctx.contentH);
  const distH = (height / 2) / (tanV * fracH);
  const distW = (width / 2) / (tanV * ctx.aspect * fracW);
  const dist = Math.max(distH, distW, minDist);
  const d = dir.clone().normalize().multiplyScalar(dist);
  camera.position.copy(target).add(d);
  camera.lookAt(target);
}

/** Dispose every geometry / material / texture under a root (never the shared env). */
export function disposeTree(root) {
  root.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    mats.forEach((m) => {
      ['map', 'alphaMap'].forEach((k) => { if (m[k] && !m[k].userData.shared) m[k].dispose(); });
      m.dispose();
    });
  });
}
