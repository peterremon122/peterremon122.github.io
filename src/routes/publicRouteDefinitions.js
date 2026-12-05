import { PROJECT_ORDER } from '../data/portfolioData.js';

export const PUBLIC_ROUTE_DEFINITIONS = [
  { id: 'home', index: true, paths: ['/'] },
  { id: 'services', path: 'services', paths: ['/services'] },
  { id: 'about', path: 'about', paths: ['/about'] },
  { id: 'credentials', path: 'credentials', paths: ['/credentials'] },
  { id: 'contact', path: 'contact', paths: ['/contact'] },
  {
    id: 'project',
    path: 'work/:slug',
    paths: PROJECT_ORDER.map((project) => `/work/${project.id}`),
  },
];

export const PUBLIC_PAGE_PATHS = PUBLIC_ROUTE_DEFINITIONS.flatMap((route) => route.paths);
