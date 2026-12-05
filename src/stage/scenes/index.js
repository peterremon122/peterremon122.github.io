// Scene modules are loaded on demand — only when an anchor for that scene nears the viewport.
export const SCENE_LOADERS = {
  hero: () => import('./hero.js'),
  ipanel: () => import('./ipanel.js'),
  infinity: () => import('./infinity.js'),
  metrosync: () => import('./metrosync.js'),
  api: () => import('./api.js'),
  services: () => import('./services.js'),
  archive: () => import('./archive.js'),
};
