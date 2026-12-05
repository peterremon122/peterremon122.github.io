/* SERVICES — six small objects, one connected build.
   Each service is a distinct procedural module on its own plinth; thin lines show they
   integrate. Hovering or focusing a service in the HTML list lifts its module
   (state.active = index). */
import {
  addLights, blobShadow, box, circlePoints, createMaterials, damp, disposeTree, edges, frameCamera, lineFrom, segments,
} from '../kit.js';

export default async function create({ THREE }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 80);
  const mats = createMaterials();
  addLights(scene);
  const root = new THREE.Group(); scene.add(root);

  const slots = [[-2.7, 1.25], [0, 1.25], [2.7, 1.25], [-2.7, -1.25], [0, -1.25], [2.7, -1.25]];
  const mods = slots.map(([x, z]) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); root.add(g);
    const plinth = box(2.0, 0.06, 1.9, mats.glass, { cast: false }); edges(plinth, mats.lineCyan); g.add(plinth);
    const obj = new THREE.Group(); obj.position.y = 0.06; g.add(obj);
    return { g, obj, lift: 0, base: new THREE.Vector3(x, 0, z) };
  });

  // 0 corporate website: browser window with page structure
  { const o = mods[0].obj;
    const w = box(1.3, 0.9, 0.05, mats.bone); w.position.y = 0.55; w.rotation.x = -0.1; edges(w, mats.lineInk); o.add(w);
    const h = box(1.3, 0.14, 0.06, mats.navy); h.position.set(0, 0.95, 0.01); h.rotation.x = -0.1; o.add(h);
    [[-0.3, 0.6, 0.55], [-0.38, 0.45, 0.4], [-0.4, 0.3, 0.3]].forEach(([x, y, l]) => { const ln = box(l, 0.05, 0.06, mats.ink); ln.position.set(x, y, 0.04); ln.rotation.x = -0.1; o.add(ln); });
    const img = box(0.38, 0.4, 0.06, mats.cyanSolid); img.position.set(0.38, 0.5, 0.04); img.rotation.x = -0.1; o.add(img); }
  // 1 e-commerce: carton bag with tag
  { const o = mods[1].obj;
    const b = box(0.95, 0.8, 0.6, mats.bone); b.position.y = 0.4; edges(b, mats.lineInk); o.add(b);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 10, 32, Math.PI), mats.ink); handle.position.y = 0.8; o.add(handle);
    const tag = box(0.22, 0.3, 0.02, mats.vermilion); tag.position.set(0.25, 0.45, 0.31); o.add(tag); }
  // 2 react application: nested component cubes + orbit rings
  { const o = mods[2].obj;
    const core = box(0.4, 0.4, 0.4, mats.cyanSolid); core.position.y = 0.6; o.add(core);
    [0, 1, 2].forEach((i) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.014, 8, 64), mats.ink); r.position.y = 0.6; r.rotation.set(i * Math.PI / 3, i * Math.PI / 3 + 0.4, 0); o.add(r); });
    const out = box(0.9, 0.9, 0.9, mats.glass, { cast: false }); out.position.y = 0.6; edges(out, mats.lineInk); o.add(out); }
  // 3 dashboard: panel with columns
  { const o = mods[3].obj;
    const p = box(1.5, 0.05, 1.1, mats.navy); p.position.y = 0.05; o.add(p);
    [0.25, 0.55, 0.4, 0.8, 0.62].forEach((h, i) => { const c = box(0.17, h, 0.17, i === 3 ? mats.vermilion : mats.paper); c.position.set(-0.55 + i * 0.28, 0.075 + h / 2, 0.15); o.add(c); });
    const l = box(1.2, 0.03, 0.05, mats.cyanSolid); l.position.set(0, 0.09, -0.35); o.add(l); }
  // 4 REST API: branching routes
  { const o = mods[4].obj;
    const pts = [[-0.8, 0.12, 0], [-0.2, 0.12, 0]]; o.add(lineFrom(pts, mats.lineCyan));
    [[0.5, 0.12, -0.5], [0.6, 0.12, 0], [0.5, 0.12, 0.5]].forEach((p) => { o.add(lineFrom([[-0.2, 0.12, 0], [0.15, 0.12, p[2]], p], mats.lineCyan)); const n = new THREE.Mesh(new THREE.OctahedronGeometry(0.12), mats.ink); n.position.set(...p); o.add(n); });
    const root0 = new THREE.Mesh(new THREE.OctahedronGeometry(0.17), mats.vermilion); root0.position.set(-0.2, 0.12, 0); o.add(root0);
    const src = box(0.28, 0.28, 0.28, mats.paper); src.position.set(-0.8, 0.2, 0); o.add(src); }
  // 5 database integration
  { const o = mods[5].obj;
    [0, 1, 2].forEach((k) => { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.15, 40), mats.navy); d.position.set(-0.15, 0.12 + k * 0.2, 0); o.add(d); const r = lineFrom(circlePoints(0.465, 56, 0), mats.lineCyan, true); r.position.set(-0.15, 0.196 + k * 0.2, 0); o.add(r); });
    const plug = box(0.4, 0.18, 0.2, mats.ink); plug.position.set(0.55, 0.3, 0); o.add(plug); o.add(segments([[[0.35, 0.3, 0], [0.31, 0.3, 0]]], mats.lineCyan)); }

  // integration lines between neighbours
  const pairs = []; [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4], [2, 5]].forEach(([a, b]) => { pairs.push([[slots[a][0], 0.02, slots[a][1]], [slots[b][0], 0.02, slots[b][1]]]); });
  root.add(segments(pairs, mats.lineFaint));
  const shadow = blobShadow(8.2, 5.6, 0.1); shadow.position.set(0.2, -0.02, 0); root.add(shadow);
  const accent = lineFrom([[-1, 0.03, -0.95], [1, 0.03, -0.95], [1, 0.03, 0.95], [-1, 0.03, 0.95]], mats.lineVermilion, true); root.add(accent);

  function update(ctx) {
    const active = ctx.state?.active ?? -1;
    mods.forEach((m, i) => {
      m.lift = damp(m.lift, i === active ? 1 : 0, 6, ctx.dt, ctx.snap);
      m.obj.position.y = 0.06 + m.lift * 0.32;
      m.obj.scale.setScalar(1 + m.lift * 0.1);
      m.obj.rotation.y = ctx.reduced ? 0 : Math.sin(ctx.t * 0.3 + i) * 0.1 + m.lift * 0.35;
    });
    if (active >= 0) { accent.visible = true; accent.position.set(mods[active].base.x, 0, mods[active].base.z); } else accent.visible = false;
    const px = ctx.reduced ? 0 : ctx.pointer.x; const py = ctx.reduced ? 0 : ctx.pointer.y;
    frameCamera(camera, ctx, { dir: new THREE.Vector3(0.7 + px * 0.06, 0.85 - py * 0.03, 1.1), target: new THREE.Vector3(0, 0.4, 0), width: 8.2, height: 5.0 });
  }
  return { scene, camera, update, dispose() { disposeTree(scene); } };
}
