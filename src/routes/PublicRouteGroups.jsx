import { Route, Routes } from 'react-router-dom';
import About from '../pages/About.jsx';
import Contact from '../pages/Contact.jsx';
import Credentials from '../pages/Credentials.jsx';
import Home from '../pages/Home.jsx';
import NotFound from '../pages/NotFound.jsx';
import ProjectCaseStudy from '../pages/ProjectCaseStudy.jsx';
import Services from '../pages/Services.jsx';
import { PUBLIC_ROUTE_DEFINITIONS } from './publicRouteDefinitions.js';
import PublicPortfolioLayout from '../layouts/PublicPortfolioLayout.jsx';

const PAGE_COMPONENTS = {
  home: Home,
  services: Services,
  about: About,
  credentials: Credentials,
  contact: Contact,
  project: ProjectCaseStudy,
};

const LOCALE_ROOTS = ['/ar', '/'];

export default function PublicRouteGroups() {
  return (
    <Routes>
      {LOCALE_ROOTS.map((path) => (
        <Route key={path} path={path} element={<PublicPortfolioLayout />}>
          {PUBLIC_ROUTE_DEFINITIONS.map((route) => {
            const Page = PAGE_COMPONENTS[route.id];
            return route.index
              ? <Route key={route.id} index element={<Page />} />
              : <Route key={route.id} path={route.path} element={<Page />} />;
          })}
          <Route path="*" element={<NotFound />} />
        </Route>
      ))}
    </Routes>
  );
}
