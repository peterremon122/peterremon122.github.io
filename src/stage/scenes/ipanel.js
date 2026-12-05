/* I PANEL — commerce as one connected operation.
   The same twelve acoustic slat-panel modules are the product catalogue (explore),
   the storefront wall (configure), the contents of an order parcel (prepare) and
   the stock a transaction has to protect. state.stage: 0 explore · 1 configure ·
   2 prepare order · 3 protect stock. */
import {
  C, addLights, blobShadow, box, circlePoints, clamp, createDust, createMaterials, createPacket, damp,
  disposeTree, driftDust, edges, ease, frameCamera, lineFrom, segments, setPacketOpacity,
} from '../kit.js';

const FINISHES = [C.charcoal, C.darkWalnut, C.walnut, C.oak];

export default async function create({ THREE, mobile }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 80);
  const mats = createMaterials();
  addLights(scene);
  const root = new THREE.Group(); scene.add(root);

  /* floor drafting: plan grid + a dimension line, drawn on the page plane */
  const floor = new THREE.Group(); root.add(floor);
  const gridLines = [];
  for (let x = -4; x <= 4; x += 1) gridLines.push([[x * 1.15, 0, -1.9], [x * 1.15, 0, 2.3]]);
  for (let z = -2; z <= 2; z += 1) gridLines.push([[-4.6, 0, z + 0.2], [4.6, 0, z + 0.2]]);
  floor.add(segments(gridLines, mats.lineFaint));
  floor.add(lineFrom([[-4.7, 0, 1.55], [-0.6, 0, 1.55]], mats.lineVermilion));
  floor.add(segments([[[-4.7, 0, 1.45], [-4.7, 0, 1.65]], [[-0.6, 0, 1.45], [-0.6, 0, 1.65]]], mats.lineVermilion));

  /* ---- twelve slat-panel modules ---------------------------------------------- */
  const MW = 0.5; const MH = 1.2;
  const modules = Array.from({ length: 12 }, (_, i) => {
    const g = new THREE.Group();
    const back = box(MW, MH, 0.05, mats.navy); g.add(back);
    const slatMat = new THREE.MeshStandardMaterial({ color: FINISHES[i % 4], roughness: 0.58, metalness: 0.05 });
    for (let s = 0; s < 5; s += 1) {
      const slat = box(0.065, MH - 0.06, 0.07, slatMat); slat.position.set(-0.2 + s * 0.1, 0, 0.055); g.add(slat);
    }
    root.add(g);
    return { g, slatMat, finish: i % 4, cur: { x: 0, y: 1, z: 0, ry: 0, s: 0.001 } };
  });
  const FEATURED = 3;

  /* ---- storefront structure (appears when configuring) ---------------------------- */
  const front = new THREE.Group(); root.add(front);
  const plinth = box(3.7, 0.08, 1.5, mats.ink); plinth.position.set(-2.65, 0.04, 0.35); front.add(plinth);
  const header = box(3.45, 0.3, 0.32, mats.ink); header.position.set(-2.65, 2.78, 0.05); front.add(header);
  const plate = box(0.56, 0.14, 0.04, mats.vermilion); plate.position.set(-3.9, 2.78, 0.23); front.add(plate);
  const canopy = box(3.9, 0.05, 0.95, mats.glass, { cast: false }); canopy.position.set(-2.65, 3.0, 0.45); edges(canopy, mats.lineInk); front.add(canopy);

  /* ---- finish swatches (configure) ---------------------------------------------- */
  const swatches = new THREE.Group(); root.add(swatches);
  FINISHES.forEach((col, i) => {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 32), new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 }));
    d.position.set(-1.65 + i * 0.3, 0.1, 1.6); swatches.add(d);
  });
  const swatchRing = lineFrom(circlePoints(0.15, 48), mats.lineVermilion, true); swatches.add(swatchRing);

  /* ---- order parcel + path --------------------------------------------------------- */
  const parcel = new THREE.Group(); parcel.position.set(3.0, 0, 0.9); root.add(parcel);
  const carton = box(1.25, 0.8, 0.95, mats.bone); carton.position.y = 0.4; edges(carton, mats.lineInk); parcel.add(carton);
  const tape = box(0.2, 0.012, 0.96, mats.vermilion); tape.position.y = 0.806; parcel.add(tape);
  const tapeFront = box(0.2, 0.8, 0.012, mats.vermilion); tapeFront.position.set(0, 0.4, 0.476); parcel.add(tapeFront);

  const pathPts = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-1.1, 1.15, 1.3), new THREE.Vector3(0.9, 2.5, 1.4), new THREE.Vector3(2.9, 1.0, 0.9)).getPoints(40);
  const orderPath = lineFrom(pathPts, mats.lineCyan); root.add(orderPath);
  const orderPacket = createPacket(C.vermilion, 0xf08a6e, 0.075); root.add(orderPacket);

  /* ---- stock columns + transaction boundary ---------------------------------------- */
  const stock = new THREE.Group(); root.add(stock);
  const cubes = [];
  let seed = 3;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let r = 0; r < 2; r += 1) {
    for (let c = 0; c < 5; c += 1) {
      const n = 1 + Math.floor(rnd() * 3);
      for (let k = 0; k < n; k += 1) {
        const cube = box(0.27, 0.27, 0.27, mats.navy); edges(cube, mats.lineCyan);
        cube.position.set(2.0 + c * 0.36, 0.135 + k * 0.29, -0.95 - r * 0.38);
        stock.add(cube); cubes.push({ cube, top: k === n - 1, base: cube.position.clone() });
      }
    }
  }
  const reserved = cubes.filter((c) => c.top).slice(2, 4);
  const txn = new THREE.Group(); txn.position.set(3.0, 0.9, -0.05); root.add(txn);
  const txnBox = box(3.2, 1.6, 2.5, mats.glassDeep, { cast: false }); edges(txnBox, mats.lineVermilion); txn.add(txnBox);

  const shadows = [blobShadow(4.3, 1.9, 0.18), blobShadow(1.8, 1.4, 0.2)];
  shadows[0].position.set(-2.65, 0.003, 0.35); shadows[1].position.set(3.0, 0.003, 0.9); shadows.forEach((s) => root.add(s));

  const dust = createDust(mobile ? 40 : 90, [11, 4, 5], { size: 0.045, color: 0x0b2233, opacity: 0.4 }); dust.position.y = 1.6; root.add(dust);

  /* ---- targets ------------------------------------------------------------------------ */
  function target(i, stage, t) {
    const row = i < 6 ? 0 : 1; const col = i % 6;
    const bob = Math.sin(t * 0.8 + i) * 0.06;
    if (stage === 0) { // catalogue: loose, browsable
      return { x: -3.6 + col * 1.45, y: 0.75 + (1 - row) * 1.45 + 0.25 + bob, z: (i % 3) * 0.25 - 0.1, ry: (i % 2 ? -0.38 : 0.34), s: 0.92 };
    }
    const wall = { x: -4.4 + col * 0.56 + 0.28 + 0.52, y: 0.7 + row * 1.2, z: 0, ry: 0, s: 1 };
    if (i === FEATURED) {
      if (stage === 1) return { x: -1.65, y: 1.25, z: 1.3, ry: -0.4, s: 1.28 };
      return { x: 3.0, y: stage === 2 ? 1.3 : 1.0, z: 0.9, ry: 0, s: 0.4 };
    }
    return wall;
  }

  const stageCur = { v: 0 };
  let finishClock = 0;

  function update(ctx) {
    const stage = clamp(Math.round(ctx.state?.stage ?? 0), 0, 3);
    const t = ctx.t; const snap = ctx.snap; const dt = ctx.dt;
    stageCur.v = damp(stageCur.v, stage, 3, dt, snap);

    modules.forEach((m, i) => {
      const tg = target(i, stage, ctx.reduced ? 0 : t);
      const c = m.cur; const lam = i === FEATURED ? 4.2 : 3.2;
      c.x = damp(c.x, tg.x, lam, dt, snap); c.y = damp(c.y, tg.y, lam, dt, snap); c.z = damp(c.z, tg.z, lam, dt, snap);
      c.ry = damp(c.ry, tg.ry, lam, dt, snap); c.s = damp(c.s, tg.s, lam, dt, snap);
      m.g.position.set(c.x, c.y, c.z); m.g.rotation.y = c.ry; m.g.scale.setScalar(Math.max(c.s, 0.001));
    });

    // the featured module cycles through the real finish options while configuring
    const f = modules[FEATURED];
    if (stage === 1 && !ctx.reduced) { finishClock += dt; if (finishClock > 1.4) { finishClock = 0; f.finish = (f.finish + 1) % 4; } }
    if (stage !== 1) finishClock = 0;
    f.slatMat.color.lerp(new THREE.Color(FINISHES[f.finish]), snap ? 1 : 1 - Math.exp(-6 * dt));
    swatchRing.position.set(-1.65 + f.finish * 0.3, 0.14, 1.6);

    const k = (a, b) => clamp((stageCur.v - a) / (b - a));
    const frontK = ease.out(k(0.2, 1)); const swK = clamp(1 - Math.abs(stageCur.v - 1) * 1.2);
    const parcelK = ease.out(k(1.3, 2)); const stockK = ease.out(k(2.3, 3));
    front.scale.set(1, Math.max(frontK, 0.001), 1); front.visible = frontK > 0.01;
    swatches.visible = swK > 0.02; swatches.scale.setScalar(Math.max(swK, 0.001));
    parcel.visible = parcelK > 0.01; parcel.scale.setScalar(Math.max(parcelK, 0.001));
    orderPath.visible = stageCur.v > 1.7; orderPath.geometry.setDrawRange(0, Math.floor(pathPts.length * ease.io(clamp((stageCur.v - 1.7) / 0.9))));
    stock.visible = stockK > 0.01; stock.scale.setScalar(Math.max(stockK, 0.001));
    txn.visible = stockK > 0.01; txn.scale.set(Math.max(stockK, 0.001), Math.max(stockK, 0.001), Math.max(stockK, 0.001));

    // the units a transaction commits are marked in vermilion
    reserved.forEach(({ cube }) => { cube.material = stage >= 3 ? mats.vermilion : mats.navy; });

    // an order packet travels storefront → parcel while a request is "in flight"
    const flight = stage >= 2 ? (ctx.reduced ? 0.55 : (t * 0.35) % 1) : -1;
    if (flight >= 0) {
      const p = pathPts[Math.min(pathPts.length - 1, Math.floor(flight * (pathPts.length - 1)))];
      orderPacket.position.copy(p); setPacketOpacity(orderPacket, 1);
    } else setPacketOpacity(orderPacket, 0);

    shadows[0].material.opacity = 0.18 * frontK; shadows[1].material.opacity = 0.2 * parcelK;
    driftDust(dust, t, 0.07);

    const px = ctx.reduced ? 0 : ctx.pointer.x; const py = ctx.reduced ? 0 : ctx.pointer.y;
    root.rotation.y = damp(root.rotation.y, px * 0.08, 3, dt, snap);
    frameCamera(camera, ctx, {
      dir: new THREE.Vector3(0.28 + px * 0.05, 0.34 - py * 0.03, 1.25), target: new THREE.Vector3(0.25, 1.3, 0.1), width: 10.8, height: 5.0,
    });
  }

  return { scene, camera, update, dispose() { disposeTree(scene); } };
}
