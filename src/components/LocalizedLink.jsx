import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext.jsx';

function localizePathname(pathname) {
  if (!pathname || !pathname.startsWith('/') || pathname === '/ar' || pathname.startsWith('/ar/')) {
    return pathname;
  }

  return pathname === '/' ? '/ar/' : `/ar${pathname}`;
}

function localizeDestination(to, language) {
  if (language !== 'ar') return to;

  if (typeof to === 'string') {
    const match = to.match(/^([^?#]*)(\?[^#]*)?(#.*)?$/);
    if (!match) return to;
    const [, pathname, search = '', hash = ''] = match;
    const localizedPath = localizePathname(pathname);
    return `${localizedPath || ''}${search}${hash}`;
  }

  if (to && typeof to === 'object' && to.pathname) {
    return { ...to, pathname: localizePathname(to.pathname) };
  }

  return to;
}

function getRootHref(to) {
  if (typeof to === 'string') {
    const match = to.match(/^([^?#]*)(\?[^#]*)?(#.*)?$/);
    if (match?.[1] === '/') {
      return `${import.meta.env.BASE_URL}${match[2] || ''}${match[3] || ''}`;
    }
  }

  if (to && typeof to === 'object' && to.pathname === '/') {
    return `${import.meta.env.BASE_URL}${to.search || ''}${to.hash || ''}`;
  }

  return null;
}

export default function LocalizedLink({ to, ...props }) {
  const { language } = useLanguage();
  const destination = localizeDestination(to, language);
  const rootHref = getRootHref(destination);

  return rootHref
    ? <a href={rootHref} {...props} />
    : <Link to={destination} {...props} />;
}
