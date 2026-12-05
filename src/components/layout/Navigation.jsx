import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { MOTION, gsap, useGSAP } from '../../motion/motion';
import { PROFILE } from '../../data/portfolioData';
import LocalizedLink from '../LocalizedLink.jsx';
import BrandMark from '../ui/BrandMark';
import styles from './Navigation.module.css';
import { useLanguage } from '../../i18n/LanguageContext';
import { getLocalizedPath } from '../../seo/pageMetadata.js';

export default function Navigation() {
  const { language, setLanguage, t, isArabic } = useLanguage();
  const LINKS = [
    { label: isArabic ? 'الأعمال' : 'Work', to: '/#selected-work', id: 'work' },
    { label: isArabic ? 'الخدمات' : 'Services', to: '/services', id: 'services' },
    { label: isArabic ? 'نبذة' : 'About', to: '/about', id: 'about' },
    { label: isArabic ? 'الشهادات' : 'Credentials', to: '/credentials', id: 'credentials' },
    { label: isArabic ? 'تواصل' : 'Contact', to: '/contact', id: 'contact' },
  ];
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navRef = useRef(null);

  useEffect(() => { setMenuOpen(false); }, [location.pathname, location.hash]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // lock page scroll while the mobile menu is open
  useEffect(() => {
    document.documentElement.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.documentElement.style.overflow = ''; };
  }, [menuOpen]);

  // the active indicator glides to the current destination
  useGSAP(() => {
    const indicator = navRef.current.querySelector(`.${styles.activeIndicator}`);
    const activeLink = navRef.current.querySelector('[aria-current="page"][data-nav-link]');
    if (!indicator) return;
    if (!activeLink) { gsap.to(indicator, { width: 0, duration: 0.25 }); return; }
    const position = { x: activeLink.offsetLeft, width: activeLink.offsetWidth };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.set(indicator, position);
    else gsap.to(indicator, { ...position, duration: 0.5, ease: MOTION.ease.editorial });
  }, { scope: navRef, dependencies: [location.pathname], revertOnUpdate: true });

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => { if (event.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  function isCurrent(id) {
    const path = getLocalizedPath(location.pathname, 'en').replace(/\/+$/, '') || '/';
    if (id === 'work') return path === '/' || path.startsWith('/work/');
    return path === `/${id}`;
  }

  return (
    <>
    <header className={`${styles.header} ${scrolled || menuOpen ? styles.scrolled : ''}`}>
      <nav className={styles.nav} ref={navRef} aria-label={isArabic ? 'التنقل الرئيسي' : 'Primary navigation'}>
        <LocalizedLink className={styles.wordmark} to="/" aria-label={isArabic ? 'بيتر ريمون، الصفحة الرئيسية' : 'Peter Remon, home'}>
          <span className={styles.wordmarkMark} aria-hidden="true">
            <BrandMark className={styles.brandSvg} />
          </span>
          <span className={styles.wordmarkText}>
            <strong>Peter Remon</strong>
            <small>{isArabic ? 'مواقع وتطبيقات' : 'Frontend / Fullstack'}</small>
          </span>
        </LocalizedLink>

        <ul className={styles.links}>
          {LINKS.map((link) => (
            <li key={link.id}>
              <LocalizedLink
                className={styles.link} to={link.to} data-nav-link
                aria-current={isCurrent(link.id) ? 'page' : undefined}
              >{link.label}</LocalizedLink>
            </li>
          ))}
          <li aria-hidden="true" className={styles.activeIndicator} />
        </ul>

        <div className={styles.languageSwitch} role="group" aria-label={t('common.switchTo')}>
          <button type="button" lang="en" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>EN</button>
          <span aria-hidden="true">/</span>
          <button type="button" lang="ar" aria-pressed={language === 'ar'} onClick={() => setLanguage('ar')}>العربية</button>
        </div>

        <LocalizedLink className={styles.contactLink} to="/contact">{t('common.startProject')}</LocalizedLink>

        <button
          className={styles.toggle} type="button"
          aria-label={menuOpen ? (isArabic ? 'إغلاق قائمة التنقل' : 'Close navigation menu') : (isArabic ? 'فتح قائمة التنقل' : 'Open navigation menu')}
          aria-expanded={menuOpen} aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span /><span />
        </button>

      </nav>
    </header>
    <div
      id="mobile-navigation"
      className={styles.drawer}
      style={menuOpen ? { visibility: 'visible', opacity: 1, pointerEvents: 'auto', transition: 'opacity .3s ease' } : { transition: 'opacity .2s ease, visibility 0s .2s' }}
      aria-hidden={!menuOpen} inert={!menuOpen}
    >
      <ul className={styles.drawerLinks}>
        {LINKS.map((link, index) => (
          <li key={link.id}>
            <LocalizedLink
              className={styles.drawerLink} to={link.to}
              aria-current={isCurrent(link.id) ? 'page' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              <span className={styles.drawerIndex}>0{index + 1}</span>
              {link.label}
              <span aria-hidden="true">↗</span>
            </LocalizedLink>
          </li>
        ))}
      </ul>
      <p className={styles.drawerFoot}>{PROFILE.email}</p>
    </div>
    </>
  );
}
