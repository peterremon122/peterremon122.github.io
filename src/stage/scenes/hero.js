/* HERO — "Strata"
   Three dimensional layers — interface, application logic, data — assembled out
   of loose material. A request (vermilion) descends through the layers and the
   response (cyan) returns by another route. On scroll the strata separate, which
   is the exploded-view reading of "beyond the interface".
   options.variant === 'closing' reuses the language as a compact, resolved stack. */
import {
  C, addLights, blobShadow, box, circlePoints, clamp, createDust, createMaterials, createPacket, damp, disposeTree,
  driftDust, edges, ease, frameCamera, lerp, lineFrom, segments, seg, setPacketOpacity,
} from '../kit.js';

function rng(seed) {
  let a = seed;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export default async function create({ THREE, mobile, reduced, options }) {
  const closing = options.variant === 'closing';
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 80);
  const mats = createMaterials();
  const root = new THREE.Group(); scene.add(root);

  const W = 3.4; const D = 2.3;
  const S = closing ? 0.78 : 1.18; // layer spacing
  const floorY = closing ? -1.55 : -2.15;

  addLights(scene);

  /* ---- drafting floor: registration rings, axes and ticks drawn on the page ---- */
  const floor = new THREE.Group(); floor.position.y = floorY + 0.002; scene.add(floor);
  [2.2, 3.35].forEach((r, i) => floor.add(lineFrom(circlePoints(r, 128), i ? mats.lineFaint : mats.lineInk, true)));
  const ticks = []; for (let a = 0; a < 360; a += 10) {
    const rad = (a * Math.PI) / 180; const len = a % 30 === 0 ? 0.2 : 0.09; const r = 3.35;
    ticks.push([[Math.cos(rad) * r, 0, Math.sin(rad) * r], [Math.cos(rad) * (r + len), 0, Math.sin(rad) * (r + len)]]);
  }
  floor.add(segments(ticks, mats.lineInk));
  floor.add(segments([[[-3.9, 0, 0], [3.9, 0, 0]], [[0, 0, -3.9], [0, 0, 3.9]]], mats.lineFaint));
  const shadows = [0, 1, 2].map(() => { const b = blobShadow(W * 1.08, D * 1.12, 0.2); b.position.y = 0.004; floor.add(b); return b; });
  const dim = lineFrom([[-W / 2, 0, D / 2 + 0.45], [W / 2, 0, D / 2 + 0.45]], mats.lineVermilion); floor.add(dim);
  floor.add(segments([[[-W / 2, 0, D / 2 + 0.33], [-W / 2, 0, D / 2 + 0.57]], [[W / 2, 0, D / 2 + 0.33], [W / 2, 0, D / 2 + 0.57]]], mats.lineVermilion));

  /* ---- layer: interface ----------------------------------------------------- */
  const ui = new THREE.Group();
  const uiSlab = box(W, 0.07, D, mats.glass, { cast: false }); edges(uiSlab, mats.lineInk); ui.add(uiSlab);
  const onUi = (w, h, d, x, z, mat, withEdges) => {
    const m = box(w, h, d, mat); m.position.set(x, 0.035 + h / 2, z); ui.add(m);
    if (withEdges) edges(m, withEdges); return m;
  };
  onUi(3.0, 0.04, 0.16, 0, -0.92, mats.navy);
  onUi(1.55, 0.05, 0.42, -0.72, -0.42, mats.ink);
  [0.02, 0.17, 0.32].forEach((z, i) => onUi(1.25 - i * 0.28, 0.025, 0.05, -0.86 + (-i * 0.14), z - 0.02, mats.bone));
  const hero = onUi(1.05, 0.05, 0.95, 0.95, -0.1, mats.navy, mats.lineCyan);
  [-1.0, 0, 1.0].forEach((x) => onUi(0.88, 0.045, 0.5, x, 0.78, mats.paper, mats.lineFaint));
  const cta = onUi(0.55, 0.07, 0.17, -1.05, 0.5, mats.vermilion);

  /* ---- layer: application logic -------------------------------------------- */
  const logic = new THREE.Group();
  const logicSlab = box(W, 0.05, D, mats.glassDeep, { cast: false }); edges(logicSlab, mats.lineCyan); logic.add(logicSlab);
  const rand = rng(11);
  const cols = 5; const rows = 4; const grid = [];
  const nodeGeo = new THREE.OctahedronGeometry(0.075);
  const keyGeo = new THREE.OctahedronGeometry(0.13);
  for (let j = 0; j < rows; j += 1) {
    for (let i = 0; i < cols; i += 1) {
      const x = -1.35 + i * 0.675 + (rand() - 0.5) * 0.22; const z = -0.82 + j * 0.55 + (rand() - 0.5) * 0.18;
      grid.push({ i, j, x, z });
    }
  }
  const keyIdx = new Set([1 * cols + 0, 1 * cols + 4]); // A at left, B at right
  const A = grid[1 * cols + 0]; const B = grid[1 * cols + 4];
  A.x = -1.05; A.z = 0.5; B.x = 0.95; B.z = -0.1; // aligned under the CTA and the media block
  const pairs = []; const hi = [];
  grid.forEach((n) => {
    const m = new THREE.Mesh(keyIdx.has(n.j * cols + n.i) ? keyGeo : nodeGeo, keyIdx.has(n.j * cols + n.i) ? mats.cyanSolid : mats.ink);
    m.position.set(n.x, 0.1, n.z); m.castShadow = true; logic.add(m);
    const right = grid[n.j * cols + n.i + 1]; const down = grid[(n.j + 1) * cols + n.i];
    if (n.i < cols - 1 && rand() > 0.28) pairs.push([[n.x, 0.1, n.z], [right.x, 0.1, right.z]]);
    if (n.j < rows - 1 && rand() > 0.35) pairs.push([[n.x, 0.1, n.z], [down.x, 0.1, down.z]]);
  });
  logic.add(segments(pairs, mats.lineInk));
  // the response route A → B across the logic layer
  const route = [[A.x, 0.1, A.z], [A.x, 0.1, 0.05], [0.1, 0.1, 0.05], [0.1, 0.1, B.z], [B.x, 0.1, B.z]];
  logic.add(lineFrom(route, mats.lineCyan));

  /* ---- layer: data ---------------------------------------------------------- */
  const data = new THREE.Group();
  const dataSlab = box(W, 0.06, D, mats.glassDeep, { cast: false }); edges(dataSlab, mats.lineCyan); data.add(dataSlab);
  const stacks = [[A.x, A.z], [0.2, 0.35], [B.x, B.z]];
  stacks.forEach(([x, z], si) => {
    for (let k = 0; k < 3; k += 1) {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.1, 48), mats.navy);
      disc.position.set(x, 0.08 + k * 0.15, z); disc.castShadow = true; data.add(disc);
      const ring = lineFrom(circlePoints(0.445, 64, 0), si === 0 && k === 2 ? mats.lineVermilion : mats.lineCyan, true);
      ring.position.set(x, 0.131 + k * 0.15, z); data.add(ring);
    }
  });

  const layers = [ui, logic, data]; layers.forEach((l) => root.add(l));

  /* ---- vertical connectors + packets --------------------------------------- */
  const connectors = new THREE.Group(); root.add(connectors);
  const connA = lineFrom([[A.x, 0, A.z], [A.x, 1, A.z]], mats.lineCyan);
  const connB = lineFrom([[B.x, 0, B.z], [B.x, 1, B.z]], mats.lineCyan);
  connectors.add(connA, connB);

  const req = createPacket(C.vermilion, 0xf08a6e, 0.075); const res = createPacket(0x1fb5da, 0x3cc9ee, 0.065);
  root.add(req, res);
  const ripples = Array.from({ length: 3 }, () => {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.2, 48), new THREE.MeshBasicMaterial({ color: 0x1296b8, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; root.add(m); return m;
  });

  /* ---- labels (engine pins HTML annotations to these) ------------------------ */
  const marks = ['interface', 'logic', 'data'].map((name, i) => {
    const o = new THREE.Object3D(); o.position.set(W / 2, 0, i === 0 ? 0.3 : 0.1); layers[i].add(o); return { name, object: o };
  });

  /* ---- dust ----------------------------------------------------------------- */
  const dust = createDust(mobile ? 90 : closing ? 70 : 170, [8, 6, 6], { size: 0.045, color: 0x0b2233, opacity: 0.5 });
  root.add(dust);

  /* ---- state ---------------------------------------------------------------- */
  let start = null; let spread = 0; let yaw = 0; let pitch = 0;
  const target = new THREE.Vector3(0, closing ? -0.1 : 0, 0);
  const dir = closing ? new THREE.Vector3(0.75, 0.6, 1.3) : new THREE.Vector3(0.9, 0.55, 1.25);

  let curSy = S;
  const requestPath = (u) => { // u 0..1  →  CTA → logic A → data A
    const top = curSy + 0.2; const mid = 0.12; const low = -curSy + 0.5;
    const y = u < 0.5 ? lerp(top, mid, ease.io(u / 0.5)) : lerp(mid, low, ease.io((u - 0.5) / 0.5));
    return [A.x, y, A.z];
  };
  const responsePath = (u) => { // data A → logic A → route → logic B → UI media block
    if (u < 0.25) return [A.x, lerp(-curSy + 0.5, 0.12, ease.io(u / 0.25)), A.z];
    if (u < 0.7) {
      const k = (u - 0.25) / 0.45; const n = route.length - 1; const f = k * n; const i = Math.min(n - 1, Math.floor(f)); const r = f - i;
      return [lerp(route[i][0], route[i + 1][0], r), 0.12, lerp(route[i][2], route[i + 1][2], r)];
    }
    return [B.x, lerp(0.12, curSy + 0.2, ease.io((u - 0.7) / 0.3)), B.z];
  };

  function update(ctx) {
    if (start === null) start = ctx.t;
    const t = ctx.t - start;
    const intro = reduced || ctx.reduced ? 1 : seg(t, 0.15, 3.0);

    // exploded view on scroll (hero only)
    const targetSpread = closing ? 0 : clamp(ctx.sOut * 1.15);
    spread = damp(spread, targetSpread, 4, ctx.dt, ctx.snap);
    const sy = S + spread * 1.05; curSy = sy;
    const closeTilt = closing ? clamp(1 - ctx.sMid * 1.4) * 0.2 : 0;

    layers.forEach((layer, i) => {
      const p = ease.out(seg(intro, i * 0.16, 0.7 + i * 0.16));
      const rest = (1 - i) * sy; // ui +, logic 0, data -
      const from = (1 - i) * (S + 2.4) + (i === 1 ? 0.2 : 0);
      layer.visible = p > 0.002;
      layer.position.y = lerp(from, rest, p);
      layer.rotation.y = (1 - p) * (i === 1 ? -1.2 : 0.9 * (1 - i));
      layer.scale.setScalar(lerp(0.55, 1, p));
    });
    connectors.visible = intro > 0.9;
    connA.scale.y = connB.scale.y = 2 * sy; connA.position.y = connB.position.y = -sy;

    // pointer parallax + slow idle breathing
    const idle = ctx.reduced ? 0 : Math.sin(ctx.t * 0.25) * 0.035;
    yaw = damp(yaw, (ctx.pointer.x * 0.22) + spread * 0.5 + idle + closeTilt, 3.5, ctx.dt, ctx.snap);
    pitch = damp(pitch, ctx.pointer.y * 0.05, 3.5, ctx.dt, ctx.snap);
    root.rotation.y = yaw; root.rotation.x = pitch;
    floor.rotation.y = yaw * 0.4;

    // signal cycle
    const period = 7.5; const c = ctx.reduced ? 1.7 : (t - 3.2) % period; const live = ctx.reduced || t > 3.2;
    const reqU = clamp(seg(c, 0.6, 2.5)); const resU = clamp(seg(c, 3.1, 5.6));
    const reqOn = live && reqU > 0 && reqU < 1; const resOn = live && resU > 0 && resU < 1;
    const rp = requestPath(reqU); req.position.set(rp[0], rp[1], rp[2]);
    const sp = responsePath(resU); res.position.set(sp[0], sp[1], sp[2]);
    setPacketOpacity(req, reqOn ? 1 : 0); setPacketOpacity(res, resOn ? 1 : 0);

    // ripples where a packet crosses a layer
    const hits = [
      [reqU, 0.5, A.x, A.z, 0], [reqU, 1.0, A.x, A.z, -1], [resU, 1.0, B.x, B.z, 1],
    ];
    ripples.forEach((rip, idx) => {
      const [u, at, x, z, layer] = hits[idx]; const k = clamp((u - at + 0.02) / 0.22);
      const y = layer === 0 ? 0.12 : layer === -1 ? -sy + 0.26 : sy + 0.08;
      rip.position.set(x, y, z);
      const on = live && u >= at - 0.02 && k < 1;
      rip.material.opacity = on ? (1 - k) * 0.7 : 0; rip.scale.setScalar(on ? 1 + k * 2.4 : 0.001);
    });

    shadows.forEach((sh, i) => { // painted contact shadows: higher layer → wider, fainter, offset away from the key light
      const height = layers[i].position.y - floorY;
      const k = 1 + height * 0.1;
      sh.scale.set(sh.userData.w * k, 1, sh.userData.d * k);
      sh.material.opacity = Math.max(0.04, 0.17 - height * 0.026) * clamp(intro * 1.5);
      sh.position.set(height * 0.1, 0.004, height * 0.07);
      sh.rotation.y = root.rotation.y;
    });
    dust.material.opacity = 0.5 * ease.out(seg(intro, 0, 0.8)); driftDust(dust, ctx.t, 0.06);
    floor.children.forEach((c2) => { if (c2.material) c2.visible = intro > 0.3; });

    // camera
    frameCamera(camera, ctx, {
      dir, target, width: closing ? 4.4 : 5.0, height: closing ? 4.0 : (4.9 + spread * 1.6),
    });
  }

  return {
    scene, camera, update, labels: closing ? [] : marks, envIntensity: 0.6,
    dispose() { disposeTree(scene); },
  };
}
