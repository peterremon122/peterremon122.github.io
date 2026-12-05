import LocalizedLink from '../components/LocalizedLink.jsx';
import SceneAnchor from '../stage/SceneAnchor';
import ContactClosing from '../components/editorial/ContactClosing';
import { ArrowDown, ArrowUpRight } from '../components/ui/Icons';
import { CREDENTIALS, PROFILE, PROJECTS, SERVICES } from '../data/portfolioData';
import { useLanguage } from '../i18n/LanguageContext';
import { AR_SERVICES, getLocalizedProject } from '../i18n/translations';

const ipanel = PROJECTS.ipanel;
const infinity = PROJECTS['infinity-cts'];
const metro = PROJECTS.metrosync;
const api = PROJECTS['ecommerce-api'];

function StoryHead({ project, number }) {
  return (
    <>
      <p className="work-item__num" aria-hidden="true">{number}</p>
      <p className="mono work-item__cat">{project.category}</p>
      <h3 className="work-item__title"><LocalizedLink to={`/work/${project.id}`}>{project.title}</LocalizedLink></h3>
      <p className="work-item__summary">{project.summary}</p>
    </>
  );
}

export default function Home() {
  const { isArabic, t } = useLanguage();
  const services = isArabic ? AR_SERVICES : SERVICES;
  const ipanelCopy = getLocalizedProject(isArabic ? 'ar' : 'en', ipanel);
  const infinityCopy = getLocalizedProject(isArabic ? 'ar' : 'en', infinity);
  const metroCopy = getLocalizedProject(isArabic ? 'ar' : 'en', metro);
  const apiCopy = getLocalizedProject(isArabic ? 'ar' : 'en', api);
  return (
    <main id="main-content" className="page-main home">
      {/* ------------------------------------------------------------- hero */}
      <section className="hero" aria-labelledby="home-title">
        <div className="hero__scene">
          <SceneAnchor scene="hero" bleed={isArabic ? [0.16, 0.1, 0.12, 0.2] : [0.12, 0.12, 0.2, 0.22]}>
            <span className="scene-label" data-scene-label="interface"><span className="scene-label__inner"><b>01</b> {isArabic ? 'الواجهة' : 'Interface'}</span></span>
            <span className="scene-label" data-scene-label="logic"><span className="scene-label__inner"><b>02</b> {isArabic ? 'منطق التطبيق' : 'Application logic'}</span></span>
            <span className="scene-label" data-scene-label="data"><span className="scene-label__inner"><b>03</b> {isArabic ? 'البيانات' : 'Data'}</span></span>
          </SceneAnchor>
        </div>
        <div className="wrap hero__inner">
          <div className="hero__copy">
            <p className="hero__kicker mono">
              <span className="hero__pulse" aria-hidden="true" />
              {PROFILE.name} <span aria-hidden="true">/</span> {isArabic ? 'مواقع وتطبيقات وأنظمة خلفية' : PROFILE.role}
            </p>
            <h1 id="home-title" className="hero__title display" aria-label={isArabic ? 'ما وراء واجهة الموقع.' : 'Beyond the interface.'}>
              {isArabic ? (
                <><span className="hero__line"><span data-reveal="mask">حوّل فكرتك إلى</span></span><span className="hero__line"><span data-reveal="mask" className="italic-serif">منتج يعمل فعلاً<i className="hero__stop">.</i></span></span></>
              ) : (
                <><span className="hero__line"><span data-reveal="mask">Beyond the</span></span><span className="hero__line"><span data-reveal="mask" className="italic-serif">interface<i className="hero__stop">.</i></span></span></>
              )}
            </h1>
            <p className="hero__intro lead">{isArabic ? t('home.intro') : 'I build digital products — from the first interaction to the systems behind them.'}</p>
            <div className="hero__actions">
              <LocalizedLink className="btn btn--cta" to="/contact">{isArabic ? 'ناقش مشروعك' : 'Start a project'} <ArrowUpRight className="btn__arrow" /></LocalizedLink>
              <LocalizedLink className="link" to="/#selected-work">{isArabic ? t('home.explore') : 'Explore the work'} <ArrowDown className="link__arrow" /></LocalizedLink>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------ selected work */}
      <section id="selected-work" className="work" aria-labelledby="work-heading">
        <header className="wrap work__head">
          <p className="mark mono" data-reveal="fade">{isArabic ? t('home.workMark') : 'Selected work'}</p>
          {isArabic ? <h2 id="work-heading" className="h-page" data-reveal="mask">شاهد ما نُفّذ فعلاً.<br /><em>من الواجهة إلى النظام.</em></h2> : <h2 id="work-heading" className="h-page" data-reveal="mask">A clear interface.<br /><em>A considered system.</em></h2>}
          <p className="lead">{isArabic ? t('home.workLead') : 'Two client-facing platforms, followed by engineering studies that go deeper into live messaging and API design.'}</p>
        </header>

        {/* 01 — product plate + finishes board overlapping */}
        <article className="wrap work-item work-item--ipanel">
          <LocalizedLink className="work-item__plates" to={`/work/${ipanel.id}`} aria-label={isArabic ? `عرض تفاصيل مشروع ${ipanel.title}` : `Read the ${ipanel.title} case study`}>
            <figure className="plate plate--lift work-item__plate-a" data-reveal="plate">
              <img src={ipanel.visuals[0].src} alt={ipanel.visuals[0].alt} width="1122" height="1402" loading="lazy" decoding="async" />
            </figure>
            <figure className="plate plate--lift work-item__plate-b" data-reveal="plate">
              <img src={ipanel.visuals[1].src} alt={ipanel.visuals[1].alt} width="959" height="1120" loading="lazy" decoding="async" />
            </figure>
          </LocalizedLink>
          <div className="work-item__story">
            <StoryHead project={ipanelCopy} number="01" />
            <p className="mono work-item__evidence">{isArabic ? t('home.evidenceIpanel') : 'Storefront experience · Separate order API · MySQL inventory'}</p>
            <LocalizedLink className="link" to={`/work/${ipanel.id}`}>{isArabic ? t('common.readCase') : 'Read the case study'} <ArrowUpRight className="link__arrow" /></LocalizedLink>
            <p className="mono work-item__note">{isArabic ? t('home.supplied') : 'Supplied product imagery — not application screenshots.'}</p>
          </div>
        </article>

        {/* 02 — wide venue photograph bleeding off the right edge */}
        <article className="wrap work-item work-item--infinity">
          <div className="work-item__story">
            <StoryHead project={infinityCopy} number="02" />
            <p className="mono work-item__evidence">{isArabic ? t('home.evidenceInfinity') : 'Event presentation · Supabase data · Protected admin workflow'}</p>
            <LocalizedLink className="link" to={`/work/${infinity.id}`}>{isArabic ? t('common.readCase') : 'Read the case study'} <ArrowUpRight className="link__arrow" /></LocalizedLink>
            <p className="mono work-item__note">{isArabic ? t('home.supplied') : 'Supplied venue and brand material — not application screenshots.'}</p>
          </div>
          <LocalizedLink className="work-item__plates" to={`/work/${infinity.id}`} aria-label={isArabic ? `عرض تفاصيل مشروع ${infinity.title}` : `Read the ${infinity.title} case study`}>
            <figure className="plate plate--lift work-item__venue" data-reveal="plate">
              <img src={infinity.visuals[0].src} alt={infinity.visuals[0].alt} width="1448" height="1086" loading="lazy" decoding="async" />
            </figure>
            <figure className="plate plate--lift work-item__brand" data-reveal="plate">
              <img src={infinity.visuals[1].src} alt={infinity.visuals[1].alt} width="772" height="573" loading="lazy" decoding="async" />
            </figure>
          </LocalizedLink>
        </article>

        {/* 03 — the real metro map as ground, with a live signal */}
        <article className="wrap work-item work-item--metro">
          <SceneAnchor scene="metrosync" options={{}} bleed={[0.08, 0.08, 0.1, 0.12]} className="work-item__scene" />
          <div className="work-item__story">
            <StoryHead project={metroCopy} number="03" />
            <p className="mono work-item__evidence">{metro.technologies.slice(0, 5).join(' · ')}</p>
            <LocalizedLink className="link" to={`/work/${metro.id}`}>{isArabic ? t('common.readSystem') : 'Read the system study'} <ArrowUpRight className="link__arrow" /></LocalizedLink>
            <p className="mono work-item__note">{isArabic ? 'خريطة مترو القاهرة مرفقة بالمشروع؛ والإشارات نموذج توضيحي.' : 'Cairo Metro map supplied with the project; the signal is an illustrative model.'}</p>
          </div>
        </article>

        {/* 04 — typographic API, with a request moving through its layers */}
        <article className="wrap work-item work-item--api">
          <div className="work-item__story">
            <StoryHead project={apiCopy} number="04" />
            <p className="mono work-item__evidence">{api.technologies.join(' · ')}</p>
            <LocalizedLink className="link" to={`/work/${api.id}`}>{isArabic ? t('common.readSystem') : 'Read the system study'} <ArrowUpRight className="link__arrow" /></LocalizedLink>
          </div>
          <ul className="work-item__routes mono" aria-label={isArabic ? 'أمثلة لمسارات API المنفذة' : 'Examples of implemented API routes'}>
            {api.endpoints.slice(0, 5).map((e) => (
              <li key={`${e.method}${e.path}`}><b data-method={e.method}>{e.method}</b><code>{e.path}</code><span>{isArabic ? ({ 'List products':'عرض المنتجات','Read product':'قراءة منتج','Create product':'إضافة منتج','Update product':'تحديث منتج','Delete product':'حذف منتج','Read cart items':'عرض السلة','Add cart item':'إضافة للسلة','Remove cart item':'إزالة من السلة' }[e.purpose] || e.purpose) : e.purpose}</span></li>
            ))}
          </ul>
          <SceneAnchor scene="api" options={{}} bleed={[0.25, 0.04, 0.25, 0.04]} className="work-item__scene" />
        </article>
      </section>

      {/* ----------------------------------------------------------- practice */}
      <section className="practice section" aria-labelledby="practice-heading">
        <div className="wrap practice__grid">
          <div className="practice__intro">
            <p className="mark mono" data-reveal="fade">{isArabic ? t('nav.services') : 'Services'}</p>
            <h2 id="practice-heading" className="h-section" data-reveal="mask">{isArabic ? t('home.practiceTitle') : 'Useful software, shaped around the work.'}</h2>
            <p className="lead">{isArabic ? t('home.practiceLead') : 'From a clear public-facing journey to the data workflows behind it, the scope starts with the real need.'}</p>
            <LocalizedLink className="link" to="/services">{isArabic ? t('home.practiceLink') : 'Explore services'} <ArrowUpRight className="link__arrow" /></LocalizedLink>
          </div>
          <ol className="ledger">
            {services.map((s) => (
              <li key={s.number}>
                <span className="mono ledger__n">{s.number}</span>
                <div><h3>{s.title}</h3><p className="mono">{s.deliverables}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* -------------------------------------------------------------- note */}
      <section className="note section" aria-labelledby="note-heading">
        <div className="wrap note__grid">
          <h2 id="note-heading" className="note__statement" data-reveal="mask">{isArabic ? <>تجربة واضحة للزائر.<br /><em>وبنية واضحة للمشروع.</em></> : <>Make the experience clear.<br /><em>Make the system understandable.</em></>}</h2>
          <div className="note__body">
            <p>{isArabic ? t('home.note') : 'I’m Peter, a frontend and fullstack JavaScript developer based in Egypt. I value readable architecture, honest scope, and interfaces that help people finish what they came to do.'}</p>
            <p className="note__client">{isArabic ? <><strong>عمل مدفوع لعميل مستقل.</strong> نفذت مشروعًا بالتعاون مع عميل في كندا، مع الحفاظ على هويته وتفاصيله الخاصة.</> : <><strong>Independent client work.</strong> I have taken on paid freelance work with a Canadian client. Their identity and private project details are intentionally not shared.</>}</p>
            <div className="note__links">
              <LocalizedLink className="link" to="/about">{isArabic ? t('home.meet') : 'Meet the developer'} <ArrowUpRight className="link__arrow" /></LocalizedLink>
              <LocalizedLink className="link" to="/credentials">{isArabic ? t('home.credentials') : 'Browse credentials'} <ArrowUpRight className="link__arrow" /></LocalizedLink>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ record */}
      <section className="record wrap" aria-labelledby="record-heading">
        <div className="record__intro">
          <h2 id="record-heading" className="h-section" data-reveal="mask">{isArabic ? t('home.recordTitle') : 'Evidence, not decoration.'}</h2>
          <p className="lead">{isArabic ? t('home.recordLead') : 'Selected DECI certificates link directly to their Udacity verification pages. Other records are presented with the limits of their supplied evidence.'}</p>
          <LocalizedLink className="link" to="/credentials">{isArabic ? t('home.recordLink') : 'View the credential archive'} <ArrowUpRight className="link__arrow" /></LocalizedLink>
        </div>
        <ol className="record__list">
          {CREDENTIALS.deci.map((c) => (
            <li key={c.verifyUrl}>
              <div><strong>{c.title}</strong><span className="mono">{c.date} · DECI · Udacity</span></div>
              <a href={c.verifyUrl} target="_blank" rel="noreferrer" aria-label={isArabic ? `التحقق من ${c.title} لدى Udacity` : `Verify ${c.title} with Udacity`}>{isArabic ? t('common.verify') : 'Verify'} <ArrowUpRight className="link__arrow" /></a>
            </li>
          ))}
        </ol>
      </section>

      <ContactClosing eyebrow={isArabic ? t('home.closingEyebrow') : 'Start a conversation'} title={isArabic ? t('home.closingTitle') : 'Bring the brief. We’ll find the next step.'} />
    </main>
  );
}
