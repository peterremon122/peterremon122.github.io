/* METROSYNC — one announcement, one station room.
   The supplied Cairo Metro map is the ground plane (feathered into the page). Station
   rings stand on the real interchange / terminal positions. A dispatcher publishes through
   the API hub and the signal arcs to the selected station, lighting only that room's viewers.
   state: { station: index, pulse: counter }  ·  options.auto cycles stations for the home emblem. */
import mapUrl from '../../assets/projects/metrosync-map.webp';
import { METRO_STATIONS, MAP_REF } from '../metroStations.js';
import {
  C, addLights, blobShadow, box, circlePoints, clamp, createDust, createMaterials, createPacket, damp,
  disposeTree, driftDust, ease, frameCamera, lineFrom, seg, setPacketOpacity,
} from '../kit.js';

const MAP_W = 10; const MAP_H = MAP_W * (1467 / 2000);

function featherMask(THREE) {
  const w = 256; const h = 188; const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); const img = g.createImageData(w, h);
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
    const u = Math.abs((x / (w - 1)) * 2 - 1); const v = Math.abs((y / (h - 1)) * 2 - 1);
    const d = Math.max(u, v); const a = clamp((1 - d) / 0.2); const k = Math.pow(a, 1.4) * 255; const i = (y * w + x) * 4;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = k; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0); return new THREE.CanvasTexture(c);
}

export default async function create({ THREE, mobile, options, onProgress }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 90);
  const mats = createMaterials();
  addLights(scene);
  const root = new THREE.Group(); scene.add(root);

  const map = await new Promise((res) => new THREE.TextureLoader().load(mapUrl, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; res(t); onProgress?.(); }, undefined, () => res(null)));
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(MAP_W, MAP_H),
    new THREE.MeshBasicMaterial({ map, alphaMap: featherMask(THREE), transparent: true, opacity: 0.94, toneMapped: false, depthWrite: false }),
  );
  ground.rotation.x = -Math.PI / 2; ground.renderOrder = -1; root.add(ground);

  const toWorld = (px, py) => new THREE.Vector3((px / MAP_REF.w - 0.5) * MAP_W, 0.03, (py / MAP_REF.h - 0.5) * MAP_H);

  /* stations: ring + room cylinder + viewers */
  const rnd = (() => { let s = 7; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
  const stations = METRO_STATIONS.map((st) => {
    const pos = toWorld(st.px, st.py);
    const g = new THREE.Group(); g.position.copy(pos); root.add(g);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 10, 40), mats.ink); ring.rotation.x = Math.PI / 2; ring.position.y = 0.03; g.add(ring);
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 24), mats.paper); core.position.y = 0.03; g.add(core);
    const room = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.1, 40, 1, true), new THREE.MeshStandardMaterial({ color: 0x7fc6dc, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
    room.position.y = 0.55; g.add(room);
    const roomTop = lineFrom(circlePoints(0.62, 64, 1.1), mats.lineCyan, true); roomTop.visible = false; g.add(roomTop);
    const roomBase = lineFrom(circlePoints(0.62, 64, 0.02), mats.lineCyan, true); roomBase.visible = false; g.add(roomBase);
    const viewers = Array.from({ length: 7 }, () => {
      const a = rnd() * Math.PI * 2; const r = 0.15 + rnd() * 0.35;
      const v = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), new THREE.MeshStandardMaterial({ color: 0x4d6a7a, roughness: 0.5 }));
      v.position.set(Math.cos(a) * r, 0.12 + rnd() * 0.5, Math.sin(a) * r); g.add(v); return v;
    });
    const pin = new THREE.Object3D(); pin.position.y = 1.25; g.add(pin);
    return { st, g, ring, core, room, roomTop, roomBase, viewers, pin, k: 0 };
  });

  /* dispatcher → API hub */
  const dispatcher = new THREE.Group(); dispatcher.position.set(3.5, 1.5, -2.5); root.add(dispatcher);
  const dBox = box(0.7, 0.42, 0.5, mats.ink); dispatcher.add(dBox);
  const dKey = box(0.34, 0.06, 0.2, mats.vermilion); dKey.position.set(0, 0.24, 0); dispatcher.add(dKey);
  const hub = new THREE.Group(); hub.position.set(0, 2.5, 0.2); root.add(hub);
  const hubCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.28), mats.cyanSolid); hub.add(hubCore);
  const hubRing = lineFrom(circlePoints(0.55, 64), mats.lineInk, true); hub.add(hubRing);
  const pole = (x, y, z) => lineFrom([[x, 0.02, z], [x, y - 0.25, z]], mats.lineFaint);
  root.add(pole(3.5, 1.5, -2.5), pole(0, 2.5, 0.2));

  const packet = createPacket(C.vermilion, 0xf08a6e, 0.1); root.add(packet);
  const arcA = new THREE.QuadraticBezierCurve3(dispatcher.position.clone(), new THREE.Vector3(2.0, 3.5, -1.2), hub.position.clone());
  const arcLine = lineFrom(arcA.getPoints(30), mats.lineFaint); root.add(arcLine);
  const arcBLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(new THREE.QuadraticBezierCurve3(hub.position, hub.position, hub.position).getPoints(30)), mats.lineVermilion); root.add(arcBLine);
  const ripple = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.34, 56), new THREE.MeshBasicMaterial({ color: 0x1296b8, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
  ripple.rotation.x = -Math.PI / 2; root.add(ripple);

  const shadow = blobShadow(MAP_W * 1.02, MAP_H * 1.02, 0.1); shadow.position.y = -0.02; root.add(shadow);
  const dust = createDust(mobile ? 30 : 70, [11, 4, 8], { size: 0.045, color: 0x0b2233, opacity: 0.32 }); dust.position.y = 1.8; root.add(dust);

  const labels = stations.map((s) => ({ name: `st-${s.st.id}`, object: s.pin }));
  labels.push({ name: 'dispatcher', object: dispatcher });
  labels.push({ name: 'hub', object: hub });

  let flight = -1; let lastPulse = null; let autoIdx = 0; let autoClock = 0; let current = 0;
  const bezier = new THREE.QuadraticBezierCurve3(new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3());

  function update(ctx) {
    const dt = ctx.dt; const snap = ctx.snap; const t = ctx.t;
    let idx = ctx.state?.station;
    let pulse = ctx.state?.pulse ?? 0;
    if (idx === undefined) { // home emblem: cycle on its own
      if (!ctx.reduced) { autoClock += dt; if (autoClock > 4.5) { autoClock = 0; autoIdx = (autoIdx + 1) % stations.length; pulse = -1; } }
      idx = autoIdx;
      if (lastPulse === null) pulse = -1;
    }
    if (pulse !== lastPulse && !(lastPulse === null && ctx.reduced)) { flight = 0; lastPulse = pulse; current = idx; }
    if (lastPulse === null) { lastPulse = pulse; current = idx; if (ctx.reduced) flight = 1; }
    if (flight >= 0 && flight < 1 && !ctx.reduced) flight = Math.min(1, flight + dt / 2.6);
    const f = ctx.reduced ? 1 : flight;

    // a room is lit only once an announcement addressed to it has arrived
    stations.forEach((s, i) => {
      const on = i === (f >= 0.8 || ctx.reduced ? current : -1) ? 1 : 0;
      const sel = i === idx ? 1 : 0;
      s.k = damp(s.k, on, 5, dt, snap);
      s.room.material.opacity = 0.2 * s.k; s.roomTop.visible = s.roomBase.visible = s.k > 0.05;
      s.ring.scale.setScalar(1 + sel * 0.35 + s.k * 0.3);
      s.ring.material = sel || on ? mats.vermilion : mats.ink;
      s.viewers.forEach((v, vi) => {
        v.material.color.set(on ? 0x1fb5da : 0x4d6a7a);
        v.scale.setScalar(1 + s.k * 0.35 + (on && !ctx.reduced ? Math.sin(t * 3 + vi) * 0.08 : 0));
      });
    });

    // flight: dispatcher → hub (0–0.38), hub → station (0.38–0.8), room lights (0.8–1)
    const target = stations[current].g.position.clone().add(new THREE.Vector3(0, 0.7, 0));
    bezier.v0.copy(hub.position); bezier.v2.copy(target); bezier.v1.set((hub.position.x + target.x) / 2, 3.3, (hub.position.z + target.z) / 2);
    const pts = bezier.getPoints(30); arcBLine.geometry.setFromPoints(pts);
    arcBLine.visible = f > 0.3;
    if (f < 0.38 || f >= 1) {
      const u = f >= 1 ? 0 : f / 0.38; const p = arcA.getPoint(ease.io(u)); packet.position.copy(p);
      setPacketOpacity(packet, f >= 0 && f < 1 && !ctx.reduced ? 1 : 0);
    } else {
      const u = (f - 0.38) / 0.42; packet.position.copy(bezier.getPoint(ease.io(clamp(u)))); setPacketOpacity(packet, f < 0.8 ? 1 : 0);
    }
    const rk = seg(f, 0.8, 1);
    ripple.position.copy(stations[current].g.position); ripple.position.y = 0.05;
    ripple.material.opacity = f >= 0.8 && f < 1 ? (1 - rk) * 0.7 : 0; ripple.scale.setScalar(1 + rk * 3);

    hubCore.rotation.y = ctx.reduced ? 0.6 : t * 0.6; hubRing.rotation.x = Math.PI / 2 + 0.3;
    dispatcher.position.y = 1.5 + (ctx.reduced ? 0 : Math.sin(t * 0.7) * 0.05);
    driftDust(dust, t, 0.08);

    const px = ctx.reduced ? 0 : ctx.pointer.x; const py = ctx.reduced ? 0 : ctx.pointer.y;
    frameCamera(camera, ctx, {
      dir: new THREE.Vector3(0.18 + px * 0.06, 0.9 - py * 0.04, 0.85), target: new THREE.Vector3(-0.2, 0.6, 0.3), width: 11.4, height: 7.6,
    });
  }

  return { scene, camera, update, labels, dispose() { map?.dispose(); disposeTree(scene); } };
}
