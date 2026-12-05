import { useEffect, useMemo, useRef, useState } from 'react';
import SceneAnchor from '../../stage/SceneAnchor';
import ArchitectureMap from '../editorial/ArchitectureMap';
import { METRO_STATIONS } from '../../stage/metroStations';
import { CaseMeta, ProjectLinks, StepTabs } from './Shared';
import { useLanguage } from '../../i18n/LanguageContext';

/* =====================================================================
   I PANEL — a pinned storefront that moves through the commerce journey
   ===================================================================== */
export function IpanelMasthead({ project }) {
  const { isArabic } = useLanguage();
  return (
    <header className="wrap mast mast--ipanel">
      <div className="mast__copy">
        <CaseMeta project={project} />
        <h1 className="mast__title display" data-reveal="mask">{project.title}</h1>
        <p className="lead">{project.summary}</p>
        <ProjectLinks project={project} />
      </div>
      <div className="mast__plates">
        <figure className="plate plate--lift mast__plate-a" data-reveal="plate">
          <img src={project.visuals[0].src} alt={project.visuals[0].alt} width="1122" height="1402" fetchPriority="high" decoding="async" />
        </figure>
        <figure className="plate plate--lift mast__plate-b" data-reveal="plate">
          <img src={project.visuals[1].src} alt={project.visuals[1].alt} width="959" height="1120" decoding="async" />
        </figure>
        <p className="mono mast__caption">{isArabic ? 'عرض المنتج والمرجع البصري للخامات · مادة مشروع مقدمة وليست لقطة للتطبيق.' : 'Product presentation artwork and finish reference · supplied project material, not application screenshots.'}</p>
      </div>
    </header>
  );
}

export function IpanelExperience({ note }) {
  const [stage, setStage] = useState(0);
  const { isArabic } = useLanguage();
  const refs = useRef([]);
  const state = useMemo(() => ({ stage }), [stage]);

  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setStage(Number(e.target.dataset.step)); });
    }, { rootMargin: '-42% 0px -42% 0px' });
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  function select(i) {
    setStage(i);
    if (window.matchMedia('(min-width: 961px)').matches) {
      refs.current[i]?.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  }

  return (
    <>
      <section className="wrap journey section" aria-labelledby="ipanel-journey">
        <header className="journey__head">
          <p className="mark mono" data-reveal="fade">{isArabic ? 'رحلة التجارة' : 'A commerce journey'}</p>
          <h2 id="ipanel-journey" className="h-page" data-reveal="mask">{note.workflowLabel}.</h2>
          <p className="lead">{isArabic ? 'تظهر تجربة المتجر والخلفية البرمجية بشكل منفصل؛ لا تثبت المادة المرفقة اتصالًا منشورًا بينهما.' : 'The storefront experience and backend implementation are described separately; the supplied source does not establish a deployed connection between them.'}</p>
        </header>
        <div className="journey__body">
          <div className="journey__stage">
            <SceneAnchor scene="ipanel" state={state} bleed={[0.06, 0.1, 0.08, 0.04]} className="journey__scene" />
            <StepTabs steps={note.workflow} active={stage} onSelect={select} label={isArabic ? 'مرحلة رحلة التجارة' : 'Commerce journey stage'} />
            <p className="mono journey__caption" aria-live="polite">
              {(isArabic
                ? ['الوحدات البنيوية تتجمع لتكوين كتالوج قابل للتصفح.', 'تشكل الوحدات واجهة المتجر، ويعرض المنتج الخامات المتاحة.', 'ينتقل المنتج المختار إلى سلة الطلب للتوصيل أو الاستلام.', 'تحمي حدود المعاملة المخزون الذي يؤكده الطلب.']
                : ['Product modules sit as a browsable catalogue.', 'Modules form a storefront; a selected product cycles through its finishes.', 'The selected product moves into an order parcel for delivery or pickup.', 'A transaction boundary protects the stock the order commits.'])[stage]}
              {' '}{isArabic ? 'نموذج ثلاثي الأبعاد إجرائي.' : 'Procedural 3D model.'}
            </p>
          </div>
          <ol className="journey__steps">
            {note.workflow.map(([index, label, detail], i) => (
              <li key={index} ref={(el) => { refs.current[i] = el; }} data-step={i} aria-current={stage === i ? 'step' : undefined} className={stage === i ? 'is-active' : ''}>
                <span className="mono">{index}</span>
                <h3>{label}</h3>
                <p>{detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wrap txn" aria-label={isArabic ? 'معاملة الطلب' : 'Order transaction'}>
        <span className="rule" data-reveal="rule" />
        <p className="mono">{isArabic ? 'الخلفية · معاملة الطلب' : 'Backend · order transaction'}</p>
        <p className="txn__line">{isArabic ? <>اقرأ السعر والمخزون الحاليين، <em>تحقق</em> من الإصدار والكمية، ثم احفظ الطلب وتغيير المخزون معًا.</> : <>Read current price and stock, <em>validate</em> variant and quantity, then commit the order and the inventory change together.</>}</p>
      </section>

      <section className="wrap case-archwrap section" aria-label={isArabic ? 'اختيار المنتج إلى الطلب والمخزون' : 'Variant choice to order and inventory'}>
        <ArchitectureMap variant="ipanel" />
      </section>
    </>
  );
}

/* =====================================================================
   INFINITY CTS — a physical hall and the digital layer that runs it
   ===================================================================== */
export function InfinityMasthead({ project }) {
  const { isArabic } = useLanguage();
  return (
    <header className="mast mast--infinity">
      <div className="wrap mast__copy">
        <CaseMeta project={project} />
        <h1 className="mast__title display" data-reveal="mask">{project.title}</h1>
        <div className="mast__row">
          <p className="lead">{project.summary}</p>
          <ProjectLinks project={project} />
        </div>
      </div>
      <div className="wrap mast__photo">
        <figure className="plate plate--lift mast__venue" data-reveal="plate">
          <img src={project.visuals[0].src} alt={project.visuals[0].alt} width="1448" height="1086" fetchPriority="high" decoding="async" />
        </figure>
        <figure className="plate plate--lift mast__brand" data-reveal="plate">
          <img src={project.visuals[1].src} alt={project.visuals[1].alt} width="772" height="573" decoding="async" />
        </figure>
        <p className="mono mast__caption">{isArabic ? 'صور المكان وعرض الهوية · مادة مشروع مقدمة وليست لقطة للتطبيق.' : 'Venue photography and brand presentation · supplied project material, not application screenshots.'}</p>
      </div>
    </header>
  );
}

export function InfinityExperience({ note }) {
  const [stage, setStage] = useState(0);
  const { isArabic } = useLanguage();
  const state = useMemo(() => ({ stage }), [stage]);
  const captions = isArabic ? [
    'القاعة: المدخل والمقاعد والمنصة وبوابات الحوامل تحت الإضاءة.',
    'انتقل الاستفسار من المدخل إلى قائمة السجلات أعلاه.',
    'لا يُفتح بوابة الوصول إلا لمسؤول مصرح له.',
    'يُعاد ترتيب المعرض ويصبح أحد الإطارات صورة الغلاف.',
  ] : [
    'The hall: entrance, seating, stage and truss portals under light.',
    'An enquiry travels from the entrance into the record list above.',
    'The access gate opens only for an authorised administrator.',
    'The gallery is re-ordered and one frame becomes the cover.',
  ];
  return (
    <>
      <section className="wrap hall section" aria-labelledby="infinity-exp">
        <header className="hall__head">
          <p className="mark mono" data-reveal="fade">{isArabic ? 'تجربة الفعاليات' : 'Event experience'}</p>
          <h2 id="infinity-exp" className="h-page" data-reveal="mask">{note.workflowLabel}.</h2>
          <p className="lead">{note.premise}</p>
        </header>
        <SceneAnchor scene="infinity" state={state} bleed={[0.1, 0.03, 0.14, 0.03]} className="hall__scene" />
        <StepTabs steps={note.workflow} active={stage} onSelect={setStage} label={isArabic ? 'من التجربة العامة إلى الإدارة' : 'Public experience to administration'} />
        <p className="mono hall__caption" aria-live="polite">{captions[stage]} {isArabic ? 'نموذج ثلاثي الأبعاد إجرائي؛ تستخدم إطارات المعرض صورة المكان المرفقة.' : 'Procedural 3D model; gallery frames use the supplied venue photograph.'}</p>
      </section>
      <section className="wrap case-archwrap" aria-label={isArabic ? 'سير الاستفسار والفعاليات والوسائط' : 'Inquiry, events and media workflow'}>
        <ArchitectureMap variant="infinity" />
        <p className="case-boundary">{note.boundary}</p>
      </section>
    </>
  );
}

/* =====================================================================
   METROSYNC — pick a station, publish, watch one room receive it
   ===================================================================== */
export function MetroMasthead({ project }) {
  const { isArabic } = useLanguage();
  return (
    <header className="wrap mast mast--metro">
      <CaseMeta project={project} />
      <h1 className="mast__title display" data-reveal="mask">{project.title}</h1>
      <div className="mast__row">
        <p className="lead">{project.summary}</p>
        <ProjectLinks project={project} />
      </div>
    </header>
  );
}

export function MetroExperience({ note }) {
  const [station, setStation] = useState(2);
  const [pulse, setPulse] = useState(0);
  const { isArabic } = useLanguage();
  const state = useMemo(() => ({ station, pulse }), [station, pulse]);
  const current = METRO_STATIONS[station];
  return (
    <>
      <section className="wrap rooms section" aria-labelledby="metro-exp">
        <header className="rooms__head">
          <p className="mark mono" data-reveal="fade">{isArabic ? 'اتصال لحظي' : 'Real-time communication'}</p>
          <h2 id="metro-exp" className="h-page" data-reveal="mask">{note.workflowLabel}.</h2>
        </header>
        <div className="rooms__body">
          <div className="rooms__controls">
            <p className="lead">{note.premise}</p>
            <fieldset className="rooms__stations">
              <legend className="mono">{isArabic ? '1 · اختر غرفة المحطة' : '1 · Choose a station room'}</legend>
              {METRO_STATIONS.map((s, i) => (
                <label key={s.id} className={station === i ? 'is-on' : ''}>
                  <input type="radio" name="metro-station" checked={station === i} onChange={() => setStation(i)} />
                  <span>{s.name}</span>
                </label>
              ))}
            </fieldset>
            <div>
              <p className="mono rooms__legend">{isArabic ? '2 · ينشر المسؤول' : '2 · Dispatcher publishes'}</p>
              <button type="button" className="btn" onClick={() => setPulse((p) => p + 1)}>{isArabic ? 'نشر إعلان' : 'Publish an announcement'}</button>
            </div>
            <p className="rooms__readout" role="status" aria-live="polite">
              {pulse === 0
                ? (isArabic ? 'اختر غرفة محطة، ثم انشر الإعلان. يستقبل التحديث مشاهدو هذه الغرفة فقط.' : `Select a station room, then publish. Only viewers in that room receive the update.`)
                : (isArabic ? `نُشر الإعلان في غرفة ${current.name}. يستقبلها مشاهدو هذه الغرفة فقط، ولا يستقبلها مشاهدو المحطات الأخرى.` : `Announcement published to the ${current.name} room. Viewers in that room receive it; viewers in other station rooms do not.`)}
            </p>
          </div>
          <div className="rooms__stage">
            <SceneAnchor scene="metrosync" state={state} bleed={[0.1, 0.04, 0.12, 0.04]} className="rooms__scene">
              {METRO_STATIONS.map((s, i) => (
                <span key={s.id} className={`scene-label scene-label--tag ${station === i ? 'is-active' : ''}`} data-scene-label={`st-${s.id}`}><span className="scene-label__inner"><b>{isArabic ? 'غرفة' : 'Room'}</b> {s.name}</span></span>
              ))}
              <span className="scene-label scene-label--tag is-active" data-scene-label="dispatcher"><span className="scene-label__inner"><b>01</b> {isArabic ? 'مسؤول النشر' : 'Dispatcher'}</span></span>
              <span className="scene-label scene-label--tag is-active" data-scene-label="hub"><span className="scene-label__inner"><b>02</b> Express API</span></span>
            </SceneAnchor>
            <p className="mono rooms__caption">{isArabic ? 'خريطة مترو القاهرة المرفقة بالمشروع تستخدم كسطح مرئي · وليست لقطة لواجهة الركاب. نقاط المشاهدين والإعلان نموذج توضيحي وليست بيانات مباشرة.' : 'Cairo Metro map supplied with the project, used as the ground plane · not a passenger-interface capture. Viewer dots and the announcement are an illustrative model, not live data.'}</p>
          </div>
        </div>
      </section>
      <section className="wrap case-archwrap" aria-label={isArabic ? 'إرسال إعلان المسؤول إلى شاشات المحطات' : 'Dispatcher announcement to station displays'}>
        <ArchitectureMap variant="metrosync" />
        <div className="case-tests">
          <h3 className="mono">{isArabic ? 'حدود API المختبرة' : 'Tested API boundaries'}</h3>
          <p>{isArabic ? 'تغطي Jest وSupertest عرض المحطات وتسجيل الدخول ومنع إنشاء إعلان غير مصرح به.' : 'Jest and Supertest cover station listing, login, and unauthorized announcement creation.'}</p>
          <p className="case-boundary">{note.boundary}</p>
        </div>
      </section>
    </>
  );
}

/* =====================================================================
   E-COMMERCE REST API — send a request through the layers
   ===================================================================== */
export function ApiMasthead({ project, onSend, selection, setSelection }) {
  const { isArabic } = useLanguage();
  const { index, malformed } = selection;
  const endpoint = project.endpoints[index];
  const hasId = endpoint.path.includes(':id');
  return (
    <header className="wrap mast mast--api">
      <div className="mast__copy">
        <CaseMeta project={project} />
        <h1 className="mast__title display" data-reveal="mask">{isArabic ? <>واجهة <em className="italic-serif">REST API للتجارة الإلكترونية</em></> : <>E-Commerce <em className="italic-serif">REST API</em></>}</h1>
        <p className="lead">{project.summary}</p>
        <ProjectLinks project={project} />
      </div>
      <div className="console" role="group" aria-label={isArabic ? 'إرسال طلب عبر نموذج API' : 'Send a request through the API model'}>
        <p className="mono console__title">{isArabic ? 'اختر مسارًا، ثم أرسل طلبًا' : 'Choose a route, then send a request'}</p>
        <ul className="console__routes" role="radiogroup" aria-label={isArabic ? 'مسار API' : 'API route'}>
          {project.endpoints.map((e, i) => (
            <li key={`${e.method}${e.path}`}>
              <label className={index === i ? 'is-on' : ''}>
                <input type="radio" name="api-route" checked={index === i} onChange={() => setSelection((s) => ({ ...s, index: i }))} />
                <b data-method={e.method} className="mono">{e.method}</b><code>{e.path}</code><span>{isArabic ? {
                  'List products':'عرض المنتجات','Read product':'قراءة منتج','Create product':'إنشاء منتج','Update product':'تحديث منتج','Delete product':'حذف منتج','Read cart items':'قراءة عناصر السلة','Add cart item':'إضافة عنصر للسلة','Remove cart item':'إزالة عنصر من السلة'
                }[e.purpose] || e.purpose : e.purpose}</span>
              </label>
            </li>
          ))}
        </ul>
        <label className={`console__toggle ${hasId ? '' : 'is-off'}`}>
          <input type="checkbox" checked={hasId && malformed} disabled={!hasId} onChange={(e) => setSelection((s) => ({ ...s, malformed: e.target.checked }))} />
          <span>{isArabic ? `إرسال معرف غير صالح${hasId ? '' : ' (هذا المسار لا يحتوي على :id)'}` : `Send a malformed identifier${hasId ? '' : ' (this route has no :id)'}`}</span>
        </label>
        <button className="btn" type="button" onClick={onSend}>{isArabic ? 'إرسال الطلب' : 'Send request'}</button>
      </div>
    </header>
  );
}

export function ApiExperience({ project, note, selection, pulse }) {
  const { isArabic } = useLanguage();
  const endpoint = project.endpoints[selection.index];
  const hasId = endpoint.path.includes(':id');
  const valid = !(hasId && selection.malformed);
  const lane = endpoint.path.includes('/cart') ? 1 : 0;
  const state = useMemo(() => ({ valid, lane, pulse }), [valid, lane, pulse]);

  let readout;
  if (pulse === 0) readout = isArabic ? 'اختر مسارًا وأرسل طلبًا لتتبع انتقاله عبر الطبقات.' : 'Choose a route and send a request to follow it through the layers.';
  else if (!valid) readout = isArabic ? `${endpoint.method} ${endpoint.path} بمعرف غير صالح: يرفض التحقق من ObjectId الطلب قبل تشغيل أي استعلام بقاعدة البيانات.` : `${endpoint.method} ${endpoint.path} with a malformed identifier: ObjectId validation rejects it before any database query runs.`;
  else if (endpoint.method === 'POST' && endpoint.path === '/api/cart') readout = isArabic ? 'POST /api/cart: يتحقق المتحكم من وجود المنتج قبل إنشاء عنصر السلة، ثم تعود الاستجابة.' : 'POST /api/cart: the controller checks that the referenced product exists before creating the cart item, then the response returns.';
  else readout = isArabic ? `${endpoint.method} ${endpoint.path}: يجتاز الطلب التحقق، وينظم المتحكم عملية Mongoose، ثم تعود الاستجابة إلى العميل.` : `${endpoint.method} ${endpoint.path}: the request passes validation, the controller coordinates the Mongoose operation, and the response returns to the client.`;

  return (
    <>
      <section className="wrap pipeline" aria-labelledby="api-exp">
        <header className="pipeline__head">
          <h2 id="api-exp" className="h-section" data-reveal="mask">{note.workflowLabel}.</h2>
          <p className="lead">{note.premise}</p>
        </header>
        <SceneAnchor scene="api" state={state} bleed={[0.35, 0.05, 0.25, 0.05]} className="pipeline__scene">
          {(isArabic
            ? [['client','العميل'],['routes','المسارات'],['validate','التحقق ObjectId'],['controller','المتحكم'],['db','MongoDB']]
            : [['client','Client'],['routes','Routes'],['validate','ObjectId validation'],['controller','Controller'],['db','MongoDB']]
          ).map(([id, name], i) => (
            <span key={id} className="scene-label scene-label--tag scene-label--above is-active" data-scene-label={id}><span className="scene-label__inner"><b>0{i + 1}</b> {name}</span></span>
          ))}
        </SceneAnchor>
        <p className="pipeline__readout" role="status" aria-live="polite">{readout}</p>
        <p className="mono pipeline__caption">{isArabic ? 'نموذج لمسار الطلب مبني على الشفرة؛ وليس طرفًا مباشرًا مع API. نموذج ثلاثي الأبعاد إجرائي.' : 'Source-based model of the request path; not a live API console. Procedural 3D.'}</p>
      </section>
      <section className="wrap case-archwrap section" aria-label={isArabic ? 'طلب HTTP إلى المورد المخزن' : 'HTTP request to persisted resource'}>
        <ArchitectureMap variant="api" />
        <div className="case-tests">
          <h3 className="mono">{isArabic ? 'حواجز الطلب' : 'Request guards'}</h3>
          <p>{isArabic ? 'تحقق من المعرّفات قبل الاستعلام، وافحص سجلات المنتجات قبل إضافة عناصر السلة، وأعد رسائل واضحة عند عدم وجود المورد.' : 'Validate identifiers before querying. Check referenced product records before creating cart items. Return explicit not-found responses.'}</p>
          <p className="case-boundary">{note.boundary}</p>
        </div>
      </section>
    </>
  );
}
