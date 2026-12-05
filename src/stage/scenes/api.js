/* E-COMMERCE REST API — the journey of a request.
   Client → routes → ObjectId validation → controller → Mongoose / MongoDB → response.
   A valid request reaches the database and returns; a malformed id is rejected at the
   validation gate before any query runs (as the source documents).
   state: { valid: boolean, lane: 0|1 (products|cart), pulse: counter } · options.auto alternates. */
import {
  C, addLights, blobShadow, box, circlePoints, clamp, createDust, createMaterials, createPacket, damp,
  disposeTree, driftDust, edges, ease, frameCamera, lerp, lineFrom, seg, setPacketOpacity,
} from '../kit.js';

const XS = [-4.9, -2.45, 0, 2.45, 4.9];

export default async function create({ THREE, mobile }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 90);
  const mats = createMaterials();
  addLights(scene);
  const root = new THREE.Group(); scene.add(root);
  const pipe = new THREE.Group(); root.add(pipe);

  // layered platforms (each stage of the backend is its own stratum)
  XS.forEach((x) => { const s = box(1.7, 0.06, 2.0, mats.glass, { cast: false }); s.position.set(x, 0, 0); edges(s, mats.lineCyan); pipe.add(s); });

  // rails between stages: two lanes (products / cart)
  const lanes = [-0.42, 0.42];
  lanes.forEach((z) => pipe.add(lineFrom([[XS[0], 0.1, z], [XS[4], 0.1, z]], mats.lineFaint)));
  lanes.forEach((z, li) => pipe.add(lineFrom([[XS[0], 0.1, z], [XS[4], 0.1, z]], li === 0 ? mats.lineCyan : mats.lineInk)));
  const laneGlow = [pipe.children[pipe.children.length - 2], pipe.children[pipe.children.length - 1]];

  // 1 client
  const client = new THREE.Group(); client.position.set(XS[0], 0.03, 0); pipe.add(client);
  const win = box(1.1, 0.7, 0.05, mats.bone); win.position.y = 0.45; win.rotation.x = -0.12; edges(win, mats.lineInk); client.add(win);
  const bar = box(1.1, 0.12, 0.06, mats.navy); bar.position.set(0, 0.74, 0.01); bar.rotation.x = -0.12; client.add(bar);
  const send = box(0.28, 0.1, 0.07, mats.vermilion); send.position.set(0.25, 0.3, 0.05); send.rotation.x = -0.12; client.add(send);

  // 2 routes: two comb gates
  const routes = new THREE.Group(); routes.position.set(XS[1], 0.03, 0); pipe.add(routes);
  lanes.forEach((z, li) => { const g = box(0.1, 0.55, 0.5, li === 0 ? mats.cyanSolid : mats.ink); g.position.set(0.4, 0.28, z); routes.add(g); const top = box(0.8, 0.05, 0.5, mats.steel); top.position.set(0.05, 0.57, z); routes.add(top); });

  // 3 validation gate: lifts for a valid id, stays shut for a malformed one
  const gate = new THREE.Group(); gate.position.set(XS[2], 0.03, 0); pipe.add(gate);
  [-0.85, 0.85].forEach((z) => { const p = box(0.12, 0.9, 0.12, mats.ink); p.position.set(0, 0.45, z); gate.add(p); });
  const barrier = box(0.1, 0.14, 1.6, mats.vermilion); barrier.position.y = 0.2; gate.add(barrier);
  const check = new THREE.Mesh(new THREE.OctahedronGeometry(0.17), mats.cyanSolid); check.position.y = 1.1; gate.add(check);

  // 4 controller
  const controller = new THREE.Group(); controller.position.set(XS[3], 0.03, 0); pipe.add(controller);
  const cb = box(1.0, 0.5, 1.0, mats.navy); cb.position.y = 0.28; edges(cb, mats.lineCyan); controller.add(cb);
  [-0.22, 0.22].forEach((z) => { const s = box(0.5, 0.2, 0.3, mats.paper); s.position.set(0, 0.62, z); controller.add(s); });

  // 5 persistence
  const db = new THREE.Group(); db.position.set(XS[4], 0.03, 0); pipe.add(db);
  const discs = [0, 1, 2].map((k) => {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.14, 48), mats.navy); d.position.y = 0.1 + k * 0.2; db.add(d);
    const r = lineFrom(circlePoints(0.555, 64, 0), mats.lineCyan, true); r.position.y = 0.171 + k * 0.2; db.add(r); return d;
  });

  const labelNodes = ['client', 'routes', 'validate', 'controller', 'db'].map((name, i) => {
    const o = new THREE.Object3D(); o.position.set(XS[i], 1.45, 0); pipe.add(o); return { name, object: o };
  });

  const req = createPacket(0x1fb5da, 0x3cc9ee, 0.085); const rej = createPacket(C.vermilion, 0xf08a6e, 0.085); pipe.add(req, rej);
  const flash = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.45, 48), new THREE.MeshBasicMaterial({ color: C.vermilion, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
  flash.rotation.y = Math.PI / 2; flash.position.set(XS[2], 0.6, 0); pipe.add(flash);
  const pulseRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.66, 56), new THREE.MeshBasicMaterial({ color: 0x1296b8, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
  pulseRing.rotation.x = -Math.PI / 2; pulseRing.position.set(XS[4], 0.7, 0); pipe.add(pulseRing);

  const shadow = blobShadow(13, 3, 0.1); shadow.position.set(0, -0.02, 0); root.add(shadow);
  const dust = createDust(mobile ? 25 : 60, [12, 3, 4], { size: 0.045, color: 0x0b2233, opacity: 0.3 }); dust.position.y = 1; root.add(dust);

  let flight = -1; let lastPulse = null; let cur = { valid: true, lane: 0 }; let autoClock = 99; let autoToggle = false;

  const xAt = (u) => lerp(XS[0] + 0.5, XS[4], u);

  function update(ctx) {
    const dt = ctx.dt; const snap = ctx.snap; const t = ctx.t;
    let { valid = true, lane = 0, pulse } = ctx.state || {};
    if (pulse === undefined) { // home emblem: alternate valid / malformed on its own
      autoClock += ctx.reduced ? 0 : dt;
      if (autoClock > 7) { autoClock = 0; autoToggle = !autoToggle; pulse = (lastPulse ?? 0) + 1; valid = !autoToggle; lane = autoToggle ? 1 : 0; cur = { valid, lane }; flight = 0; lastPulse = pulse; }
      else pulse = lastPulse ?? 0;
    } else if (pulse !== lastPulse) { lastPulse = pulse; cur = { valid, lane }; flight = ctx.reduced ? 1 : 0; }
    if (lastPulse === null) lastPulse = 0;
    if (flight >= 0 && flight < 1 && !ctx.reduced) flight = Math.min(1, flight + dt / (cur.valid ? 6 : 4.4));
    const f = ctx.reduced ? 1 : flight;
    const z = lanes[cur.lane];

    // lane emphasis follows the request being made
    laneGlow[0].material = cur.lane === 0 ? mats.lineCyan : mats.lineFaint; laneGlow[1].material = cur.lane === 1 ? mats.lineCyan : mats.lineFaint;

    // validation gate: only opens for a valid id
    const open = cur.valid && f > 0.2 && f < 0.7 ? 1 : 0;
    barrier.position.y = damp(barrier.position.y, 0.2 + open * 0.8, 6, dt, snap);
    barrier.material = !cur.valid && f > 0.25 ? mats.vermilion : (open ? mats.cyanSolid : mats.vermilion);
    check.rotation.y = ctx.reduced ? 0.6 : t * 0.9;

    req.visible = rej.visible = false; flash.material.opacity = 0; pulseRing.material.opacity = 0;
    if (f >= 0) {
      if (cur.valid) {
        if (f < 0.5) { const u = f / 0.5; req.position.set(xAt(u), 0.28 + Math.sin(u * Math.PI) * 0.18, z); setPacketOpacity(req, 1); }
        else if (f < 0.62) { req.position.set(XS[4], 0.7, 0); setPacketOpacity(req, 1); const k = seg(f, 0.5, 0.62); pulseRing.scale.setScalar(1 + k * 1.2); pulseRing.material.opacity = (1 - k) * 0.7; }
        else if (f < 1) { const u = (f - 0.62) / 0.38; rej.position.set(lerp(XS[4], XS[0] + 0.5, ease.io(u)), 0.28, z); setPacketOpacity(rej, 1); rej.userData.core.material.color.set(0x1fb5da); }
      } else if (f < 0.3) { const u = f / 0.3; req.position.set(lerp(XS[0] + 0.5, XS[2] - 0.1, ease.out(u)), 0.28, z); setPacketOpacity(req, 1); }
      else if (f < 0.42) { const k = seg(f, 0.3, 0.42); flash.scale.setScalar(1 + k * 1.1); flash.material.opacity = (1 - k) * 0.9; rej.position.set(XS[2] - 0.1, 0.28, z); setPacketOpacity(rej, 1); rej.userData.core.material.color.set(C.vermilion); }
      else if (f < 1) { const u = clamp((f - 0.42) / 0.5); rej.position.set(lerp(XS[2] - 0.1, XS[0] + 0.5, ease.io(u)), 0.28, z); setPacketOpacity(rej, u < 1 ? 1 : 0); rej.userData.core.material.color.set(C.vermilion); }
      if (ctx.reduced && f >= 1) { // static state: show the packet where the story is most legible
        if (cur.valid) { req.position.set(xAt(0.62), 0.4, z); setPacketOpacity(req, 1); } else { flash.material.opacity = 0.8; rej.position.set(XS[2] - 0.1, 0.28, z); setPacketOpacity(rej, 1); }
      }
    }
    discs.forEach((d, k) => { d.position.y = 0.1 + k * 0.2 + (cur.valid && f > 0.5 && f < 0.62 ? Math.sin(seg(f, 0.5, 0.62) * Math.PI) * 0.05 * (k + 1) : 0); });
    driftDust(dust, t, 0.06);

    // wide screens: pipeline runs left→right. narrow screens: it runs down the page.
    const narrow = ctx.aspect < 1.2;
    pipe.rotation.y = damp(pipe.rotation.y, narrow ? -Math.PI / 2 : 0, 4, dt, snap);
    shadow.rotation.y = pipe.rotation.y;
    const px = ctx.reduced ? 0 : ctx.pointer.x; const py = ctx.reduced ? 0 : ctx.pointer.y;
    if (narrow) {
      frameCamera(camera, ctx, { dir: new THREE.Vector3(0.4 + px * 0.05, 1.3, 0.75), target: new THREE.Vector3(0, 0.5, 0), width: 5.0, height: 14.4 });
    } else {
      frameCamera(camera, ctx, { dir: new THREE.Vector3(0.12 + px * 0.06, 0.62 - py * 0.03, 1.05), target: new THREE.Vector3(0, 0.6, 0), width: 13.2, height: 4.1 });
    }
  }

  return { scene, camera, update, labels: labelNodes, dispose() { disposeTree(scene); } };
}
