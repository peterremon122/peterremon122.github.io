import { useEffect, useRef, useState } from 'react';
import LocalizedLink from '../LocalizedLink.jsx';
import { PROFILE, PROJECT_ORDER } from '../../data/portfolioData';
import { ArrowUpRight } from '../ui/Icons';
import styles from './Footer.module.css';
import { useLanguage } from '../../i18n/LanguageContext';
import { getLocalizedProject } from '../../i18n/translations';

const PHONE_DISPLAY = '+20 01281283181';
const PHONE_HREF = 'tel:+2001281283181';
const WHATSAPP_URL = 'https://wa.me/201281283181';

const NAV_LINKS = [
  { label: 'Selected work', to: '/#selected-work' },
  { label: 'Services', to: '/services' },
  { label: 'About', to: '/about' },
  { label: 'Credentials', to: '/credentials' },
  { label: 'Contact', to: '/contact' },
];

function WhatsAppIcon({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M12 2.75a9.25 9.25 0 0 0-8.04 13.82L2.8 21.2l4.75-1.13A9.25 9.25 0 1 0 12 2.75Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M9.35 8.85c-.2-.45-.4-.46-.6-.47h-.5c-.18 0-.46.07-.7.33-.24.27-.92.9-.92 2.18s.94 2.53 1.07 2.7c.13.18 1.82 2.9 4.5 3.95 2.22.88 2.68.7 3.16.66.48-.05 1.56-.64 1.78-1.26.22-.62.22-1.15.15-1.26-.06-.11-.24-.18-.5-.31-.26-.13-1.56-.77-1.8-.86-.24-.09-.42-.13-.6.13-.17.27-.68.86-.83 1.04-.15.18-.3.2-.56.07-.26-.13-1.1-.41-2.1-1.3-.78-.7-1.3-1.56-1.45-1.82-.15-.27-.02-.41.11-.54.12-.12.26-.3.4-.46.13-.15.17-.26.26-.44.09-.18.04-.33-.02-.46-.07-.13-.58-1.42-.81-1.95Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function Footer() {
  const { isArabic, t } = useLanguage();
  const year = new Date().getFullYear();
  const footerRef = useRef(null);
  const [copiedField, setCopiedField] = useState(null);
  const [isInView, setIsInView] = useState(() => {
    if (typeof window === 'undefined') return true;
    return (
      !('IntersectionObserver' in window) ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );
  });

  useEffect(() => {
    const el = footerRef.current;
    if (!el || isInView) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isInView]);

  function handlePointerMove(event) {
    const el = footerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${Math.round(event.clientX - rect.left)}px`);
    el.style.setProperty('--my', `${Math.round(event.clientY - rect.top)}px`);
  }

  async function handleCopy(field, value) {
    if (!navigator.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === field ? null : prev));
      }, 2000);
    } catch {
      // Clipboard access may be blocked in restricted contexts; fail silently.
    }
  }

  function handleBackToTop() {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }

  return (
    <footer
      ref={footerRef}
      className={`${styles.footer} ${isInView ? styles.isIn : ''}`}
      onPointerMove={handlePointerMove}
      aria-label={isArabic ? 'تذييل الموقع' : 'Site footer'}
    >
      <div className={styles.datumLine} aria-hidden="true" />
      <div className={styles.gridGlow} aria-hidden="true" />

      <div className={styles.inner}>
        <div className={styles.grid}>
          {/* Column 1: Engineering Conversion CTA */}
          <div className={`${styles.ctaCol} ${styles.revealCol}`} style={{ '--col-delay': '0ms' }}>
            <span className={styles.eyebrow}>
              <span className={styles.liveDot} aria-hidden="true" />
              {isArabic ? 'مشروع جديد؟' : 'SYS.DISPATCH // START A PROJECT'}
            </span>
            <h2 className={styles.headline}>
              {isArabic ? <>حوّل فكرتك إلى <em>منتج رقمي</em> جاهز للاستخدام.</> : <>Turn an idea into a <em>working</em> web system.</>}
            </h2>
            <p className={styles.pitch}>
              {isArabic ? 'واجهات React، وخدمات Node.js، ومواقع ومشاريع ويب تنفذ بوضوح.' : 'React interfaces, Node.js backends, and storefronts engineered cleanly and built to ship.'}
            </p>
            <div className={styles.actions}>
              <a
                className={styles.whatsappBtn}
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={isArabic ? `ابدأ مشروعك عبر واتساب مع ${PROFILE.name} (${PHONE_DISPLAY})` : `Start your project on WhatsApp with ${PROFILE.name} (${PHONE_DISPLAY})`}
              >
                <span className={styles.btnCornerTL} aria-hidden="true" />
                <span className={styles.btnCornerBR} aria-hidden="true" />
                <WhatsAppIcon className={styles.whatsappIcon} />
                <span>{isArabic ? 'تحدث عبر واتساب' : 'Start on WhatsApp'}</span>
                <span className={styles.whatsappArrow} aria-hidden="true">↗</span>
              </a>
              <LocalizedLink className={styles.secondaryCta} to="/contact">
                <span>{isArabic ? 'أو اكتب ملخص المشروع' : 'Or send a project brief'}</span>
                <ArrowUpRight />
              </LocalizedLink>
            </div>
            <p className={styles.ctaNote}>
              {isArabic ? 'يمكنك البدء برسالة قصيرة ترسم فكرة المشروع فقط.' : 'Fastest reply on WhatsApp — send a quick message to scope your project.'}
            </p>
          </div>

          {/* Column 2: Site Navigation */}
          <nav
            className={`${styles.col} ${styles.revealCol}`}
            style={{ '--col-delay': '90ms' }}
            aria-label={isArabic ? 'تنقل التذييل' : 'Footer navigation'}
          >
            <h2 className={styles.colTitle}>{isArabic ? '01 · تنقل' : '01 · Navigate'}</h2>
            <ul className={styles.linkList}>
              {NAV_LINKS.map((item) => (
                <li key={item.to}>
                  <LocalizedLink className={styles.navLink} to={item.to}>
                    {isArabic ? ({ '/#selected-work':'الأعمال المختارة','/services':'الخدمات','/about':'نبذة','/credentials':'الشهادات','/contact':'تواصل' }[item.to] || item.label) : item.label}
                  </LocalizedLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 3: Best Projects */}
          <nav
            className={`${styles.col} ${styles.revealCol}`}
            style={{ '--col-delay': '180ms' }}
            aria-label={isArabic ? 'أبرز المشاريع' : 'Featured projects'}
          >
            <h2 className={styles.colTitle}>{isArabic ? '02 · أبرز المشاريع' : '02 · Best Projects'}</h2>
            <ul className={styles.linkList}>
              {PROJECT_ORDER.map((project) => (
                <li key={project.id}>
                  <LocalizedLink className={styles.projectLink} to={`/work/${project.id}`}>
                    <span className={styles.projectIndex}>{project.index}</span>
                    <span>{getLocalizedProject(isArabic ? 'ar' : 'en', project).title}</span>
                  </LocalizedLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 4: Direct Contact */}
          <div
            className={`${styles.col} ${styles.revealCol}`}
            style={{ '--col-delay': '270ms' }}
          >
            <h2 className={styles.colTitle}>{isArabic ? '03 · تواصل مباشر' : '03 · Direct Contact'}</h2>
            <div className={styles.contactList}>
              <div className={styles.contactItem}>
                <span className={styles.contactLabel}>{isArabic ? 'البريد الإلكتروني' : 'Email'}</span>
                <div className={styles.contactRow}>
                  <a className={styles.contactValue} href={`mailto:${PROFILE.email}`}>
                    {PROFILE.email}
                  </a>
                  <button
                    type="button"
                    className={`${styles.copyBtn} ${copiedField === 'email' ? styles.copyBtnCopied : ''}`}
                    onClick={() => handleCopy('email', PROFILE.email)}
                    aria-label={isArabic ? 'نسخ عنوان البريد الإلكتروني' : 'Copy email address'}
                  >
                    {copiedField === 'email' ? (isArabic ? 'تم النسخ' : 'Copied') : (isArabic ? 'نسخ' : 'Copy')}
                  </button>
                </div>
              </div>

              <div className={styles.contactItem}>
                <span className={styles.contactLabel}>{isArabic ? 'الهاتف' : 'Phone'}</span>
                <div className={styles.contactRow}>
                  <a className={styles.contactValue} href={PHONE_HREF}>
                    {PHONE_DISPLAY}
                  </a>
                  <button
                    type="button"
                    className={`${styles.copyBtn} ${copiedField === 'phone' ? styles.copyBtnCopied : ''}`}
                    onClick={() => handleCopy('phone', PHONE_DISPLAY)}
                    aria-label={isArabic ? 'نسخ رقم الهاتف' : 'Copy phone number'}
                  >
                    {copiedField === 'phone' ? (isArabic ? 'تم النسخ' : 'Copied') : (isArabic ? 'نسخ' : 'Copy')}
                  </button>
                </div>
              </div>

              <div className={styles.contactItem}>
                <span className={styles.contactLabel}>GitHub</span>
                <a
                  className={styles.contactValue}
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  @{PROFILE.githubHandle} <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Compact Bottom Colophon */}
        <div className={styles.base}>
          <span>
            © {year} {PROFILE.name} — {isArabic ? 'مصر' : PROFILE.location}
          </span>
          <div className={styles.baseRight}>
            <span>{isArabic ? 'مطوّر مواقع وتطبيقات وأنظمة خلفية' : PROFILE.role}</span>
            <button
              type="button"
              className={styles.topBtn}
              onClick={handleBackToTop}
              aria-label={isArabic ? 'العودة إلى أعلى الصفحة' : 'Back to top'}
            >
              {isArabic ? 'للأعلى' : 'Top'} <span aria-hidden="true">↑</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
