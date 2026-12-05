import { useMemo, useState } from 'react';
import LocalizedLink from '../components/LocalizedLink.jsx';
import SceneAnchor from '../stage/SceneAnchor';
import PageHead from '../components/editorial/PageHead';
import ContactClosing from '../components/editorial/ContactClosing';
import { ArrowUpRight } from '../components/ui/Icons';
import { SERVICES } from '../data/portfolioData';
import { useLanguage } from '../i18n/LanguageContext';
import { AR_SERVICES } from '../i18n/translations';

const PROCESS = [
  { number: '01', title: 'Understand', description: 'Talk through the users, business context, existing systems and the outcome you need.' },
  { number: '02', title: 'Define', description: 'Agree on pages, flows, integrations, priorities and a practical delivery sequence.' },
  { number: '03', title: 'Build', description: 'Implement the interface and system in reviewable steps, testing the important paths as we go.' },
  { number: '04', title: 'Hand over', description: 'Walk through the work, document what was built and agree any next steps.' },
];

export default function Services() {
  const { isArabic } = useLanguage();
  const process = isArabic ? [
    { number:'01', title:'نفهم', description:'المستخدم والهدف ووضع المشروع الحالي.' },
    { number:'02', title:'نحدد', description:'الصفحات والتدفقات والتقنيات وأولوية العمل.' },
    { number:'03', title:'نبني', description:'تنفيذ الواجهة والنظام على مراحل مع مراجعة مستمرة.' },
    { number:'04', title:'نسلّم', description:'شرح النتيجة وتوثيقها واتفاق الخطوة التالية إن كانت مطلوبة.' },
  ] : PROCESS;
  const serviceList = isArabic ? AR_SERVICES : SERVICES;
  const [active, setActive] = useState(0);
  const state = useMemo(() => ({ active }), [active]);

  return (
    <main id="main-content" className="page-main services-page">
      <PageHead
        index={isArabic ? 'الخدمات' : 'Services'} aside={isArabic ? 'من الواجهة إلى قاعدة البيانات' : 'From first interaction to data'}
        title={isArabic ? 'تنفيذ يناسب المشروع، لا قالبًا جاهزًا.' : 'Make the useful thing, work beautifully.'}
        description={isArabic ? 'مواقع وتطبيقات وواجهات خلفية مبنية للغرض الذي تحتاجه فعلاً.' : 'Web development for teams who need a clear customer experience and a dependable system behind it.'}
      />

      <section className="wrap svc" aria-labelledby="svc-title">
        <div className="svc__stage">
          <SceneAnchor scene="services" state={state} bleed={[0.08, 0.06, 0.08, 0.06]} className="svc__scene" />
          <p className="mono svc__caption">{isArabic ? 'اختر خدمة لترى طبيعة التنفيذ المقترح.' : 'Six procedural modules, one connected build. Hover or focus a service to lift its module.'}</p>
        </div>
        <div className="svc__main">
          <header className="svc__intro">
            <h2 id="svc-title" className="h-section" data-reveal="mask">{isArabic ? <>نبدأ بالسؤال الصحيح. <em>ثم نختار التنفيذ المناسب.</em></> : <>Start with the outcome. <em>Choose the right build.</em></>}</h2>
            <p className="lead">{isArabic ? 'موقع بسيط، متجر، أو تطبيق متكامل. نحدد المتطلبات والحدود قبل كتابة الشفرة.' : 'One focused deliverable or a connected application. Scope, constraints and integrations are agreed before implementation begins.'}</p>
          </header>
          <ol className="svc__list">
            {serviceList.map((service, i) => (
              <li
                key={service.number} className={active === i ? 'is-active' : ''}
                onMouseEnter={() => setActive(i)} onFocusCapture={() => setActive(i)}
              >
                <span className="mono svc__n">{service.number}</span>
                <div className="svc__body">
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                  <p className="mono svc__deliver"><span>{isArabic ? 'التسليمات' : 'Deliverables'}</span> {service.deliverables}</p>
                </div>
                <LocalizedLink className="svc__go" to="/contact" aria-label={isArabic ? `ناقش ${service.title}` : `Discuss ${service.title}`}><ArrowUpRight /></LocalizedLink>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wrap process section" aria-labelledby="process-title">
        <header className="process__head">
          <p className="mark mono" data-reveal="fade">{isArabic ? 'طريقة العمل' : 'How the work moves'}</p>
          <h2 id="process-title" className="h-section" data-reveal="mask">{isArabic ? <>خطوات محددة. <em>وتقدم واضح.</em></> : <>Clear decisions. <em>Visible progress.</em></>}</h2>
          <p className="lead">{isArabic ? 'يبقى النطاق والقرار واضحين من المحادثة الأولى حتى التسليم.' : 'Keep the project grounded in what it needs to do, from the first conversation through handover.'}</p>
        </header>
        <ol className="process__steps">
          <span className="process__line rule" data-reveal="rule" aria-hidden="true" />
          {process.map((step) => (
            <li key={step.number}>
              <span className="mono">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap fit" aria-labelledby="fit-title">
        <h2 id="fit-title" className="h-section" data-reveal="mask">{isArabic ? <>لديك فكرة؟ <em>نحوّلها إلى خطة عمل.</em></> : <>Bring a specific problem. <em>Or bring the early idea.</em></>}</h2>
        <div className="fit__copy">
          <p>{isArabic ? 'نحدد المطلوب والميزانية والجدول وفق النطاق الحقيقي، قبل بدء التنفيذ.' : 'We can start with users, constraints and the result the product needs to support. Budget, timeline and ongoing support depend on the scope agreed before work begins.'}</p>
          <LocalizedLink className="link" to="/contact">{isArabic ? 'أرسل فكرة المشروع' : 'Share your project brief'} <ArrowUpRight className="link__arrow" /></LocalizedLink>
        </div>
      </section>

      <ContactClosing eyebrow={isArabic ? 'لنبدأ بهدوء' : 'A practical first step'} title={isArabic ? 'لننظر ماذا يمكن إنجازه.' : 'Tell me what needs to work better.'} />
    </main>
  );
}
