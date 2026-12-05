/* CREDENTIALS — the archive.
   Certificates (privacy-safe display copies from /public/credentials) are stacked like
   filed sheets and fan open as the page is scrolled or hovered. */
import { addLights, blobShadow, box, clamp, createMaterials, damp, disposeTree, edges, frameCamera, lineFrom } from '../kit.js';

const FILES = [
  ['deci-3.webp', 1.294], ['huawei-ai.webp', 0.707], ['tofas-level-3.webp', 1.414], ['technoxian.webp', 0.685], ['huawei-python.webp', 0.707],
];

export default async function create({ THREE, mobile, onProgress }) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 60);
  const mats = createMaterials();
  addLights(scene);
  const root = new THREE.Group(); scene.add(root);
  const base = `${import.meta.env.BASE_URL}credentials/`;
  const loader = new THREE.TextureLoader();
  const MAXD = 3.1;

  const sheets = await Promise.all(FILES.map(([file, ratio], i) => new Promise((res) => {
    loader.load(base + file, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = mobile ? 2 : 4; onProgress?.();
      const w = ratio >= 1 ? MAXD : MAXD * ratio; const h = ratio >= 1 ? MAXD / ratio : MAXD;
      const g = new THREE.Group();
      const slab = box(w + 0.05, 0.03, h + 0.05, mats.paper); g.add(slab); edges(slab, mats.lineInk);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
      face.rotation.x = -Math.PI / 2; face.position.y = 0.019; g.add(face);
      root.add(g); res({ g, i, tex, w, h });
    }, undefined, () => res(null));
  })));
  const items = sheets.filter(Boolean);
  const shadow = blobShadow(5.6, 5.2, 0.14); shadow.position.set(0.3, -0.02, 0.2); root.add(shadow);
  root.add(lineFrom([[-3.4, -0.005, 2.4], [3.4, -0.005, 2.4]], mats.lineVermilion));
  let fan = 0;

  function update(ctx) {
    const target = ctx.reduced ? 1 : clamp(0.35 + ctx.sMid * 0.9 + Math.abs(ctx.local.x) * 0.0);
    fan = damp(fan, target, 3, ctx.dt, ctx.snap);
    const n = items.length;
    items.forEach(({ g, i }, k) => {
      const u = n > 1 ? k / (n - 1) - 0.5 : 0;
      g.position.set(u * 2.6 * fan, 0.05 + k * 0.07, u * -0.5 * fan + (k % 2) * 0.0);
      g.rotation.y = u * -0.9 * fan + (ctx.reduced ? 0 : Math.sin(ctx.t * 0.25 + i) * 0.015);
    });
    const px = ctx.reduced ? 0 : ctx.pointer.x; const py = ctx.reduced ? 0 : ctx.pointer.y;
    frameCamera(camera, ctx, { dir: new THREE.Vector3(0.28 + px * 0.06, 1.0 - py * 0.05, 0.85), target: new THREE.Vector3(0, 0.2, 0), width: 8.4, height: 5.2 });
  }
  return { scene, camera, update, dispose() { items.forEach((s) => s.tex.dispose()); disposeTree(scene); } };
}
