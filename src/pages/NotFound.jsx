import LocalizedLink from '../components/LocalizedLink.jsx';
import { ArrowUpRight } from '../components/ui/Icons';
import { useLanguage } from '../i18n/LanguageContext';

export default function NotFound() {
  const { isArabic } = useLanguage();
  return (
    <main id="main-content" className="page-main not-found wrap">
      <p className="mark mono">404 / {isArabic ? 'غير موجودة' : 'Not found'}</p>
      <h1 className="display">{isArabic ? <>اتجاه <em className="italic-serif">غير صحيح.</em></> : <>Wrong <em className="italic-serif">turn.</em></>}</h1>
      <p className="lead">{isArabic ? 'الصفحة التي تبحث عنها غير موجودة. عد إلى معرض الأعمال واختر مسارًا آخر.' : 'The page you’re looking for is not here. Head back to the work and find another way through.'}</p>
      <LocalizedLink className="btn" to="/">{isArabic ? 'العودة للرئيسية' : 'Return home'} <ArrowUpRight className="btn__arrow" /></LocalizedLink>
    </main>
  );
}
