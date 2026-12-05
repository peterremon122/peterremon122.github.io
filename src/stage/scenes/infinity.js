/* INFINITY CTS — the digital system and the physical event, in one frame.
   Below: a hall drawn on the page — entrance, seating, stage and truss portals under light.
   Above: a floating layer of records, an access gate and the event gallery (using the
   supplied venue photograph). state.stage: 0 present · 1 enquire · 2 authenticate · 3 maintain. */
import venueUrl from '../../assets/projects/infinity-venue.webp';
import {
  C, addLights, blobShadow, box, clamp, createDust, createMaterials, createPacket, damp,
  disposeTree, driftDust, edges, ease, frameCamera, lerp, lineFrom, segments, seg, setPacketOpacity,
} from '../kit.js';

export default async function create({ THREE, mobile, onProgress }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 90);
  const mats = createMaterials();
  addLights(scene);
  const root = new THREE.Group(); scene.add(root);

  /* ---- the hall (physical) ----------------------------------------------------------- */
  const hall = new THREE.Group(); root.add(hall);
  hall.add(lineFrom([[-4.7, 0, -2.9], [4.7, 0, -2.9], [4.7, 0, 2.7], [-4.7, 0, 2.7]], mats.lineInk, true));
  const planLines = [];
  for (let x = -4; x <= 4; x += 1) planLines.push([[x, 0, -2.9], [x, 0, 2.7]]);
  hall.add(segments(planLines, mats.lineFaint));
  hall.add(lineFrom([[-4.7, 0, 3.1], [4.7, 0, 3.1]], mats.lineVermilion));
  hall.add(segments([[[-4.7, 0, 3.0], [-4.7, 0, 3.2]], [[4.7, 0, 3.0], [4.7, 0, 3.2]]], mats.lineVermilion));

  const stagePlat = box(4.8, 0.2, 1.8, mats.ink); stagePlat.position.set(0, 0.1, -2.0); hall.add(stagePlat);
  const stageTop = box(4.8, 0.02, 1.8, mats.steel); stageTop.position.set(0, 0.21, -2.0); hall.add(stageTop);

  // seating: curved rows facing the stage
  const seatGeo = new THREE.BoxGeometry(0.24, 0.14, 0.2);
  const seats = new THREE.InstancedMesh(seatGeo, mats.navy, 6 * 15);
  const m4 = new THREE.Matrix4(); let n = 0;
  for (let r = 0; r < 6; r += 1) {
    for (let c = 0; c < 15; c += 1) {
      const a = (c / 14 - 0.5) * 1.5; const rad = 2.7 + r * 0.34;
      m4.makeRotationY(-a * 0.9); m4.setPosition(Math.sin(a) * rad * 1.1, 0.07, -2.0 + Math.cos(a) * rad - 0.1);
      seats.setMatrixAt(n, m4); n += 1;
    }
  }
  hall.add(seats);

  // entrance gate pillars
  [-0.55, 0.55].forEach((x) => { const p = box(0.14, 1.0, 0.14, mats.ink); p.position.set(-3.6 + x, 0.5, 2.7); hall.add(p); });
  const lintel = box(1.24, 0.1, 0.16, mats.vermilion); lintel.position.set(-3.6, 1.05, 2.7); hall.add(lintel);

  // truss portals (proscenium frames) with sequential LED strips + light cones
  const portals = [];
  [[-0.85, 4.7, 2.5], [-1.5, 4.4, 2.3], [-2.15, 4.1, 2.1]].forEach(([z, w, h], i) => {
    const g = new THREE.Group(); g.position.set(0, 0.2, z);
    [-w / 2, w / 2].forEach((x) => { const v = box(0.07, h, 0.07, mats.steel); v.position.set(x, h / 2, 0); g.add(v); });
    const top = box(w, 0.07, 0.07, mats.steel); top.position.set(0, h, 0); g.add(top);
    const diag = []; const steps = Math.round(w / 0.45);
    for (let k = 0; k < steps; k += 1) { const x0 = -w / 2 + (k / steps) * w; const x1 = -w / 2 + ((k + 1) / steps) * w; diag.push([[x0, h, 0], [x1, h - 0.22, 0]], [[x1, h - 0.22, 0], [x1, h, 0]]); }
    g.add(segments(diag, mats.lineInk));
    const led = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, 0.025, 0.025), new THREE.MeshBasicMaterial({ color: 0x1fb5da, toneMapped: false, transparent: true, opacity: 0.15 }));
    led.position.set(0, h - 0.08, 0.05); g.add(led);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.1, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0x5cd6f2, transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide }));
    cone.position.set((i - 1) * 1.3, h - 1.05, 0.1); g.add(cone);
    root.add(g); portals.push({ g, led, cone, i });
  });

  /* ---- the digital layer ------------------------------------------------------------ */
  const digital = new THREE.Group(); digital.position.set(0, 3.9, 0.4); root.add(digital);
  const slab = box(9.4, 0.06, 4.6, mats.glass, { cast: false }); edges(slab, mats.lineCyan); digital.add(slab);

  // records (left): inquiry rows
  const rows = [];
  for (let i = 0; i < 4; i += 1) {
    const r = box(3.2, 0.05, 0.38, i === 3 ? mats.vermilion : mats.paper); r.position.set(-2.9, 0.055, -1.2 + i * 0.62); edges(r, mats.lineFaint);
    digital.add(r); rows.push(r);
  }
  rows[3].visible = false; // the new inquiry arrives in stage 1
  // gate (access): a ring that opens
  const gate = new THREE.Group(); gate.position.set(-0.55, 0.45, 1.3); digital.add(gate);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 12, 48), mats.ink); gate.add(ring);
  const bar = box(0.86, 0.05, 0.05, mats.vermilion); gate.add(bar);

  // gallery (right): three photographic frames from the supplied venue photo
  const loader = new THREE.TextureLoader();
  const photo = await new Promise((res) => loader.load(venueUrl, (t) => { t.colorSpace = THREE.SRGBColorSpace; res(t); onProgress?.(); }, undefined, () => res(null)));
  const frames = [0, 1, 2].map((i) => {
    let mat = mats.paper;
    if (photo) {
      const tex = photo.clone(); tex.needsUpdate = true; tex.repeat.set(0.52, 0.52); tex.offset.set([0, 0.48, 0.24][i], [0.48, 0.0, 0.24][i]);
      mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
    }
    const g = new THREE.Group();
    const mount = box(1.5, 0.05, 1.12, mats.bone); g.add(mount);
    const img = new THREE.Mesh(new THREE.PlaneGeometry(1.34, 0.96), mat); img.rotation.x = -Math.PI / 2; img.position.y = 0.032; g.add(img);
    digital.add(g); return { g, slot: i, x: 1.35 + i * 1.75 };
  });
  const cover = lineFrom([[-0.82, 0, -0.62], [0.82, 0, -0.62], [0.82, 0, 0.62], [-0.82, 0, 0.62]], mats.lineVermilion, true); cover.position.y = 0.06; digital.add(cover);

  // links between the physical zones and their digital records
  const links = new THREE.Group(); root.add(links);
  const linkDefs = [[-3.6, 2.7, -3.6, 3.9 + 0.4, 1.3], [0, 0.5, 0, 3.9, 0.4], [2.2, -2.0, 2.2, 3.9, -0.6]];
  linkDefs.forEach(([x, z, x2, y2, z2]) => links.add(lineFrom([[x, 0.02, z], [x2, y2, z2]], mats.lineCyan)));

  const req = createPacket(C.vermilion, 0xf08a6e, 0.09); const auth = createPacket(0x1fb5da, 0x3cc9ee, 0.08); root.add(req, auth);
  const shadow = blobShadow(11, 6.4, 0.07); shadow.position.set(0, 0.002, 0.2); root.add(shadow);
  const dust = createDust(mobile ? 40 : 100, [11, 5, 6], { size: 0.05, color: 0x0b2233, opacity: 0.35 }); dust.position.y = 2.3; root.add(dust);

  let order = [0, 1, 2]; let lastStage = -1; let stageT = 0;
  const frameCur = frames.map((f) => ({ x: f.x }));

  function update(ctx) {
    const stage = clamp(Math.round(ctx.state?.stage ?? 0), 0, 3); const dt = ctx.dt; const snap = ctx.snap; const t = ctx.t;
    if (stage !== lastStage) { stageT = 0; lastStage = stage; }
    stageT += ctx.reduced ? 10 : dt;

    // portals light in sequence; beams sweep while the hall is the subject
    portals.forEach(({ led, cone, i }) => {
      const pulse = ctx.reduced ? 1 : 0.5 + 0.5 * Math.sin(t * 1.6 - i * 1.1);
      led.material.opacity = 0.35 + 0.65 * pulse * (stage === 0 ? 1 : 0.45);
      cone.material.opacity = (stage === 0 ? 0.11 : 0.045) * (0.6 + 0.4 * pulse);
      cone.rotation.z = ctx.reduced ? 0.12 * (i - 1) : Math.sin(t * 0.7 + i * 2) * 0.28;
    });

    // stage 1: an enquiry travels from the entrance up to the record list
    rows[3].visible = stage >= 1;
    const enq = stage === 1 ? seg(stageT, 0.3, 2.2) : stage > 1 ? 1 : 0;
    req.position.set(lerp(-3.6, -3.6, enq), lerp(0.2, 3.95, ease.io(clamp(enq * 1.2))), lerp(2.7, 1.35, ease.io(clamp(enq * 1.2))));
    setPacketOpacity(req, stage === 1 && enq > 0 && enq < 0.95 ? 1 : 0);
    rows[3].scale.x = ctx.reduced ? 1 : damp(rows[3].scale.x, stage >= 1 ? 1 : 0.01, 4, dt, snap);

    // stage 2: the gate opens for an authorised packet
    gate.rotation.y = damp(gate.rotation.y, stage >= 2 ? Math.PI / 2 : 0, 3, dt, snap);
    const a = stage === 2 ? seg(stageT, 0.6, 2.4) : 0;
    auth.position.set(lerp(-1.6, 0.4, a), 4.35, lerp(1.3, 1.3, a));
    setPacketOpacity(auth, stage === 2 && a > 0 && a < 1 ? 1 : 0);
    bar.material = stage >= 2 ? mats.cyanSolid : mats.vermilion;

    // stage 3: gallery order is maintained; the first slot becomes the cover
    if (stage >= 3 && order[0] === 0) order = [2, 0, 1];
    if (stage < 3) order = [0, 1, 2];
    frames.forEach((f, i) => {
      const slot = order.indexOf(i); const tx = 1.35 + slot * 1.75;
      frameCur[i].x = damp(frameCur[i].x, tx, 3.2, dt, snap);
      f.g.position.set(frameCur[i].x, 0.06, 0.2 + (slot === 0 && stage >= 3 ? 0.08 : 0));
    });
    cover.position.x = frameCur[order[0]].x; cover.position.z = 0.2; cover.visible = stage >= 3;

    digital.position.y = 3.9 + (ctx.reduced ? 0 : Math.sin(t * 0.5) * 0.06);
    links.children.forEach((l, i) => { l.material = stage === [0, 1, 3][i] ? mats.lineCyan : mats.lineFaint; });
    driftDust(dust, t, 0.07);

    const px = ctx.reduced ? 0 : ctx.pointer.x; const py = ctx.reduced ? 0 : ctx.pointer.y;
    root.rotation.y = damp(root.rotation.y, px * 0.07, 3, dt, snap);
    frameCamera(camera, ctx, {
      dir: new THREE.Vector3(0.55 + px * 0.04, 0.62 - py * 0.03, 1.15), target: new THREE.Vector3(0, 2.0, 0.2), width: 11.4, height: 7.2,
    });
  }

  return { scene, camera, update, dispose() { photo?.dispose(); disposeTree(scene); } };
}
