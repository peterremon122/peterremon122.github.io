import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { getPageMetadata } from '../../seo/pageMetadata.js';

function setMeta(attribute, key, content) {
  const selector = `meta[${attribute}="${key}"]`;
  const elements = document.head.querySelectorAll(selector);
  let element = elements[0];

  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.append(element);
  } else {
    elements.forEach((duplicate) => {
      if (duplicate !== element) duplicate.remove();
    });
  }

  element.setAttribute('content', content);
}

function removeMeta(attribute, key) {
  document.head.querySelectorAll(`meta[${attribute}="${key}"]`).forEach((element) => element.remove());
}

function setStructuredData(structuredData) {
  const selector = 'script[type="application/ld+json"]';
  const scripts = document.head.querySelectorAll(selector);
  scripts.forEach((script) => script.remove());

  if (structuredData) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(structuredData);
    document.head.append(script);
  }
}

export default function PageMetadata() {
  const location = useLocation();
  const { language } = useLanguage();
  const lastPath = useRef(null);

  useEffect(() => {
    const metadata = getPageMetadata(location.pathname, language);

    document.title = metadata.title;
    setMeta('name', 'description', metadata.description);
    setMeta('name', 'robots', metadata.noindex ? 'noindex, follow' : 'index, follow');
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:title', metadata.title);
    setMeta('property', 'og:description', metadata.description);
    setMeta('property', 'og:locale', metadata.locale);
    setMeta('property', 'og:site_name', metadata.siteName);
    setMeta('name', 'twitter:card', metadata.socialImage ? 'summary_large_image' : 'summary');
    setMeta('name', 'twitter:title', metadata.title);
    setMeta('name', 'twitter:description', metadata.description);
    setStructuredData(metadata.structuredData);

    if (metadata.socialImage) {
      setMeta('property', 'og:image', metadata.socialImage);
      setMeta('property', 'og:image:width', '1200');
      setMeta('property', 'og:image:height', '630');
      setMeta('property', 'og:image:alt', metadata.socialImageAlt);
      setMeta('name', 'twitter:image', metadata.socialImage);
      setMeta('name', 'twitter:image:alt', metadata.socialImageAlt);
    } else {
      removeMeta('property', 'og:image');
      removeMeta('property', 'og:image:width');
      removeMeta('property', 'og:image:height');
      removeMeta('property', 'og:image:alt');
      removeMeta('name', 'twitter:image');
      removeMeta('name', 'twitter:image:alt');
    }

    document.documentElement.lang = metadata.language;
    document.documentElement.dir = metadata.direction;
    document.documentElement.dataset.language = metadata.language;

    if (metadata.canonical) {
      setMeta('property', 'og:url', metadata.canonical);
      setMeta('property', 'og:locale:alternate', metadata.alternateLocale);
    } else {
      removeMeta('property', 'og:url');
      removeMeta('property', 'og:locale:alternate');
    }

    document.head.querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang]').forEach((link) => link.remove());
    if (metadata.canonical) {
      const canonical = document.createElement('link');
      canonical.rel = 'canonical';
      canonical.href = metadata.canonical;
      document.head.append(canonical);

      metadata.alternates.forEach(({ language: alternateLanguage, url }) => {
        const alternate = document.createElement('link');
        alternate.rel = 'alternate';
        alternate.hreflang = alternateLanguage;
        alternate.href = url;
        document.head.append(alternate);
      });
    }

    const samePage = lastPath.current === location.pathname;
    lastPath.current = location.pathname;
    if (location.hash) {
      requestAnimationFrame(() => {
        document.getElementById(location.hash.slice(1))
          ?.scrollIntoView({ behavior: samePage ? 'smooth' : 'instant' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [location.pathname, location.hash, language]);

  return null;
}
