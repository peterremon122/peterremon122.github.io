import { Suspense } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import PublicRouteGroups from '../routes/PublicRouteGroups.jsx';

export const BASE_URL = import.meta.env.BASE_URL;

export function renderPublicPath(pathname) {
  const basename = BASE_URL.replace(/\/$/, '');
  const routePath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const initialEntry = routePath === '/'
    ? `${basename}/`
    : `${basename}${routePath}`;

  return renderToString(
    <MemoryRouter basename={basename} initialEntries={[initialEntry]}>
      <Suspense fallback={null}>
        <PublicRouteGroups />
      </Suspense>
    </MemoryRouter>,
  );
}
