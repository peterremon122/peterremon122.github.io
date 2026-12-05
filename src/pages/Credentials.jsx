import { useEffect, useRef, useState } from 'react';
import LocalizedLink from '../components/LocalizedLink.jsx';
import SceneAnchor from '../stage/SceneAnchor';
import PageHead from '../components/editorial/PageHead';
import ContactClosing from '../components/editorial/ContactClosing';
import { ArrowUpRight } from '../components/ui/Icons';
import { CREDENTIALS } from '../data/portfolioData';
import { useLanguage } from '../i18n/LanguageContext';
import { AR_CREDENTIALS } from '../i18n/translations';

const COLLECTIONS = [
  { id: 'deci', number: '01', title: 'DECI', issuer: 'Udacity', description: 'Three supplied certificates. Existing Udacity record links remain available alongside the privacy-safe display copies.', credentials: CREDENTIALS.deci },
  { id: 'huawei', number: '02', title: 'Huawei', issuer: 'ICT Academy', description: 'Eight distinct supplied certificates across artificial intelligence, data, cloud computing and programming.', credentials: CREDENTIALS.huawei },
  { id: 'tofas', number: '03', title: 'TOFAS', issuer: 'Programming', description: 'Three JavaScript achievement levels. Unique verification details are not included in the public copies.', credentials: CREDENTIALS.tofas },
  { id: 'other', number: '04', title: 'Other records', issuer: 'Additional study', description: 'Two further supplied records from Cairo University ICDL and Technoxian.', credentials: CREDENTIALS.other },
];

const CERTIFICATE_BASE = `${import.meta.env.BASE_URL}credentials/`;

function CredentialRecord({ credential, index, collection, onPreview }) {
  const { isArabic } = useLanguage();
  const imageSrc = `${CERTIFICATE_BASE}${credential.image}`;
  const destination = credential.verifyUrl || imageSrc;
  const action = credential.verifyUrl ? (isArabic ? `عرض لدى ${collection.issuer}` : `View on ${collection.issuer}`) : (isArabic ? 'فتح الشهادة' : 'Open certificate');
  const alt = isArabic ? `شهادة ${credential.title} من ${credential.issuer || collection.issuer}; نسخة عرض آمنة للخصوصية` : `${credential.title} certificate from ${credential.issuer || collection.issuer}; privacy-safe display copy`;

  return (
    <li className="cred" style={{ '--ratio': credential.aspectRatio }}>
      <span className="mono cred__index">{collection.number} / {String(index + 1).padStart(2, '0')}</span>
      <button
        className="cred__sheet" type="button" aria-haspopup="dialog"
        aria-label={isArabic ? `فتح معاينة أكبر لشهادة ${credential.title}` : `Open a larger preview of ${credential.title}`}
        onClick={() => onPreview({ src: imageSrc, alt, title: credential.title })}
      >
        <img src={imageSrc} alt="" loading="lazy" decoding="async" />
        <span className="cred__zoom mono" aria-hidden="true">{isArabic ? 'عرض الشهادة' : 'View artifact'} ↗</span>
      </button>
      <div className="cred__meta">
        <div>
          <h3>{credential.title}</h3>
          <p className="mono">{credential.issuer || collection.issuer}{credential.date ? ` / ${credential.date}` : ''}</p>
        </div>
        <a className="cred__action" href={destination} target="_blank" rel="noreferrer" aria-label={`${action}: ${credential.title}`}>
          {action} <ArrowUpRight className="link__arrow" />
        </a>
      </div>
    </li>
  );
}

export default function Credentials() {
  const [preview, setPreview] = useState(null);
  const dialogRef = useRef(null);
  const { isArabic } = useLanguage();
  const collections = isArabic ? [
    { id:'deci', number:'01', title:'DECI', issuer:'Udacity', description:'ثلاث شهادات مقدمة. تبقى روابط التحقق لدى Udacity متاحة إلى جانب نسخ العرض الآمنة للخصوصية.', credentials:CREDENTIALS.deci.map((c,i)=>({...c,...AR_CREDENTIALS.deci[i]})) },
    { id:'huawei', number:'02', title:'Huawei', issuer:'ICT Academy', description:'ثماني شهادات مختلفة في الذكاء الاصطناعي والبيانات والحوسبة السحابية وبرمجة Python.', credentials:CREDENTIALS.huawei.map((c,i)=>({...c,...AR_CREDENTIALS.huawei[i]})) },
    { id:'tofas', number:'03', title:'TOFAS', issuer:'برمجة', description:'ثلاثة مستويات في JavaScript. لا تتضمن نسخ العرض العامة تفاصيل تحقق فريدة.', credentials:CREDENTIALS.tofas.map((c,i)=>({...c,...AR_CREDENTIALS.tofas[i]})) },
    { id:'other', number:'04', title:'سجلات أخرى', issuer:'دراسة إضافية', description:'سجلان إضافيان من جامعة القاهرة وTechnoxian.', credentials:CREDENTIALS.other.map((c,i)=>({...c,...AR_CREDENTIALS.other[i]})) },
  ] : COLLECTIONS;

  useEffect(() => {
    if (preview && dialogRef.current && !dialogRef.current.open) dialogRef.current.showModal();
  }, [preview]);

  function closePreview() { if (dialogRef.current?.open) dialogRef.current.close(); }

  return (
    <main id="main-content" className="page-main credentials-page">
      <PageHead
        className="page-head--navy"
        index={isArabic ? 'الشهادات' : 'Credentials'} aside={isArabic ? 'تعليم / تدريب / تحقق' : 'Artifacts / Issuers / Evidence'}
        title={isArabic ? 'سجل التدريب، بمنتهى الوضوح.' : 'A record, not a résumé claim.'}
        description={isArabic ? 'الشهادات وسجلات التدريب التي تدعم خبرتي التقنية.' : 'A curated archive of the certificates and training records supplied for this portfolio.'}
      >
        <div className="page-head__scene">
          <SceneAnchor scene="archive" bleed={[0.1, 0.1, 0.1, 0.1]} />
        </div>
      </PageHead>

      <section className="wrap cred-intro" aria-label={isArabic ? 'نبذة عن الأرشيف' : 'About this archive'}>
        <p>{isArabic ? 'تُعرض نسخ آمنة من الشهادات المرفقة. افتحها بحجم أكبر، أو انتقل إلى جهة الإصدار عندما يتوفر رابط تحقق.' : 'Each credential is shown as a large, privacy-safe image of its supplied certificate. Open an artifact for a closer view; the adjacent action opens its existing issuer record where one is available, or the same sanitized certificate image.'}</p>
        <p className="mono">{isArabic ? 'أُزيلت البيانات الشخصية وعلامات التحقق الحساسة من نسخ العرض.' : 'Personal identifiers and private verification marks have been removed from public display copies.'}</p>
      </section>

      {collections.map((collection) => (
        <section key={collection.id} className={`wrap cred-collection cred-collection--${collection.id}`} aria-labelledby={`cred-${collection.id}`}>
          <header className="cred-collection__head">
            <p className="mono">{isArabic ? 'مجموعة' : 'Collection'} {collection.number}</p>
            <h2 id={`cred-${collection.id}`} className="h-section" data-reveal="mask">{collection.title} <em>/ {collection.issuer}</em></h2>
            <p>{collection.description}</p>
          </header>
          <ol className="cred-grid">
            {collection.credentials.map((credential, index) => (
              <CredentialRecord key={`${credential.image}-${credential.title}`} credential={credential} index={index} collection={collection} onPreview={setPreview} />
            ))}
          </ol>
        </section>
      ))}

      <section className="wrap cred-next">
        <p>{isArabic ? 'التدريب جزء من الخبرة؛ ودراسات المشروعات هي التي توضح ما طُبّق فعلاً.' : 'Training sits alongside implementation. The case studies show what was built, where, and what the source material can confirm.'}</p>
        <LocalizedLink className="link" to="/work/ipanel">{isArabic ? 'شاهد مشروعًا' : 'Read a project case study'} <ArrowUpRight className="link__arrow" /></LocalizedLink>
      </section>

      <ContactClosing eyebrow={isArabic ? 'تعلّم عملي' : 'Make learning useful'} title={isArabic ? 'هل لديك مشروع تريد مناقشته؟' : 'Have a project to discuss?'} />

      <dialog
        className="cred-dialog" ref={dialogRef} aria-labelledby="cred-dialog-title"
        onClose={() => setPreview(null)}
        onClick={(event) => { if (event.target === event.currentTarget) closePreview(); }}
      >
        {preview && (
          <div className="cred-dialog__content">
            <header>
              <div>
                <p className="mono">{isArabic ? 'شهادة / نسخة عرض عامة' : 'Certificate / Public display copy'}</p>
                <h2 id="cred-dialog-title">{preview.title}</h2>
              </div>
              <button className="btn btn--ghost" type="button" onClick={closePreview} autoFocus>{isArabic ? 'إغلاق' : 'Close'} <span aria-hidden="true">×</span></button>
            </header>
            <img src={preview.src} alt={preview.alt} />
          </div>
        )}
      </dialog>
    </main>
  );
}
