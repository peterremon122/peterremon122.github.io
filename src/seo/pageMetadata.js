import { PAGE_META, PROFILE, PROJECTS, SITE_URL } from '../data/portfolioData.js';
import { getLocalizedProject } from '../i18n/translations.js';
import { PUBLIC_PAGE_PATHS } from '../routes/publicRouteDefinitions.js';

const ARABIC_PAGE_META = {
  '/': ['بيتر ريمون — مطوّر مواقع وتطبيقات', 'شاهد أعمالًا في المتاجر وتطبيقات React وواجهات REST والأنظمة الخلفية.'],
  '/services': ['الخدمات — بيتر ريمون', 'مواقع للشركات، متاجر، تطبيقات React، لوحات إدارة، وواجهات REST.'],
  '/about': ['نبذة — بيتر ريمون', 'أعمل على الواجهة والخلفية وقواعد البيانات، وبنقل متطلبات المشروع إلى تنفيذ واضح.'],
  '/credentials': ['الشهادات — بيتر ريمون', 'سجل التدريب والشهادات وروابط التحقق المتاحة.'],
  '/contact': ['تواصل — بيتر ريمون', 'تحدث مع بيتر ريمون عن موقع أو تطبيق أو نظام ويب.'],
};

const NOT_FOUND_META = {
  en: { title: 'Page not found — Peter Remon', description: 'The requested page could not be found.' },
  ar: { title: 'الصفحة غير موجودة — بيتر ريمون', description: 'تعذر العثور على الصفحة المطلوبة.' },
};

function normalizePath(pathname) {
  const unlocalizedPath = pathname.replace(/^\/ar(?=\/|$)/, '') || '/';
  return unlocalizedPath.replace(/\/+$/, '') || '/';
}

export function getLanguageFromPath(pathname) {
  return pathname === '/ar' || pathname.startsWith('/ar/') ? 'ar' : 'en';
}

export function getLocalizedPath(pathname, language) {
  const path = normalizePath(pathname);
  if (language !== 'ar') return path;
  return path === '/' ? '/ar/' : `/ar${path}`;
}

export function getPublicUrl(pathname, language) {
  return `${SITE_URL.replace(/\/$/, '')}${getLocalizedPath(pathname, language)}`;
}

export function getPageMetadata(pathname, language = getLanguageFromPath(pathname)) {
  const path = normalizePath(pathname);
  const projectSlug = path.startsWith('/work/') ? path.slice('/work/'.length) : null;
  const project = projectSlug ? PROJECTS[projectSlug] : null;
  const isValid = PUBLIC_PAGE_PATHS.includes(path);

  if (!isValid) {
    return {
      ...NOT_FOUND_META[language],
      language,
      direction: language === 'ar' ? 'rtl' : 'ltr',
      locale: language === 'ar' ? 'ar_AR' : 'en_US',
      siteName: language === 'ar' ? 'بيتر ريمون — الأعمال' : 'Peter Remon — Portfolio',
      structuredData: null,
      socialImage: null,
      socialImageAlt: null,
      noindex: true,
      canonical: null,
      alternates: [],
    };
  }

  const localizedProject = project ? getLocalizedProject(language, project) : null;
  const metadata = localizedProject
    ? {
      title: language === 'ar'
        ? `${localizedProject.title} — دراسة مشروع — بيتر ريمون`
        : `${localizedProject.title} — Case Study — Peter Remon`,
      description: localizedProject.summary,
    }
    : language === 'ar'
      ? {
        title: ARABIC_PAGE_META[path][0],
        description: ARABIC_PAGE_META[path][1],
      }
      : PAGE_META[path];

  const isHomePage = path === '/';
  const structuredData = isHomePage
    ? {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': `${SITE_URL}#website`,
          name: 'Peter Remon — Portfolio',
          url: SITE_URL,
          inLanguage: ['en', 'ar'],
          publisher: { '@id': `${SITE_URL}#person` },
        },
        {
          '@type': 'Person',
          '@id': `${SITE_URL}#person`,
          name: PROFILE.name,
          jobTitle: PROFILE.role,
          url: SITE_URL,
          sameAs: [PROFILE.githubUrl],
        },
      ],
    }
    : null;

  return {
    ...metadata,
    language,
    direction: language === 'ar' ? 'rtl' : 'ltr',
    locale: language === 'ar' ? 'ar_AR' : 'en_US',
    alternateLocale: language === 'ar' ? 'en_US' : 'ar_AR',
    siteName: language === 'ar' ? 'بيتر ريمون — الأعمال' : 'Peter Remon — Portfolio',
    structuredData,
    socialImage: new URL('og/portfolio-share-v3.jpg', SITE_URL).href,
    socialImageAlt: language === 'ar'
      ? 'بطاقة لمحفظة بيتر ريمون عن تطوير المنتجات الرقمية من الواجهة إلى النظام.'
      : 'Peter Remon portfolio card about building digital products from interface to system.',
    noindex: false,
    canonical: getPublicUrl(path, language),
    alternates: [
      { language: 'en', url: getPublicUrl(path, 'en') },
      { language: 'ar', url: getPublicUrl(path, 'ar') },
      { language: 'x-default', url: getPublicUrl(path, 'en') },
    ],
  };
}
