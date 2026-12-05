import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource-variable/newsreader/opsz.css';
import '@fontsource-variable/newsreader/opsz-italic.css';
import '@fontsource-variable/plus-jakarta-sans/wght.css';
import '@fontsource-variable/jetbrains-mono/wght.css';
import '@fontsource-variable/cairo/wght.css';
import App from './App.jsx';
import './styles/reset.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/stage.css';
import './styles/components.css';
import './styles/home.css';
import './styles/case.css';
import './styles/pages.css';
import './styles/identity.css';

const rootElement = document.getElementById('root');
const application = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');
const browserPath = window.location.pathname === basePath
  ? '/'
  : window.location.pathname.startsWith(`${basePath}/`)
    ? window.location.pathname.slice(basePath.length)
    : window.location.pathname;
const currentPath = browserPath.replace(/\/+$/, '') || '/';
const prerenderedPath = rootElement.dataset.prerenderedPath?.replace(/\/+$/, '') || '/';

if (rootElement.hasChildNodes() && currentPath === prerenderedPath) {
  hydrateRoot(rootElement, application);
} else {
  rootElement.replaceChildren();
  createRoot(rootElement).render(application);
}
