import { createContext, useCallback, useContext, useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getLanguageFromPath, getLocalizedPath } from '../seo/pageMetadata.js';
import { translations } from './translations';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const language = getLanguageFromPath(location.pathname);
  const setLanguage = useCallback((nextLanguage) => {
    if (nextLanguage !== 'en' && nextLanguage !== 'ar') return;
    const path = getLocalizedPath(location.pathname, nextLanguage);
    if (path === '/') {
      window.location.assign(`${import.meta.env.BASE_URL}${location.search}${location.hash}`);
      return;
    }
    navigate(`${path}${location.search}${location.hash}`);
  }, [location.hash, location.pathname, location.search, navigate]);

  useEffect(() => {
    const isArabic = language === 'ar';
    document.documentElement.lang = isArabic ? 'ar' : 'en';
    document.documentElement.dir = isArabic ? 'rtl' : 'ltr';
    document.documentElement.dataset.language = language;
  }, [language]);

  const value = useMemo(() => ({
    language,
    setLanguage,
    isArabic: language === 'ar',
    t: (key, fallback = '') => {
      const result = key.split('.').reduce((value, segment) => value?.[segment], translations[language]);
      return result ?? fallback;
    },
  }), [language, setLanguage]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
}
