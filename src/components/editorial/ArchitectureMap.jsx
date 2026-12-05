import { useEffect, useRef } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';

/* Open, readable architecture drawings (no dark dashboard). Drawn in the same drafting
   language as the 3D scenes; wires draw themselves once when scrolled into view. */
const MAPS = {
  ipanel: {
    viewBox: '0 0 880 330', title: 'Variant choice to order and inventory',
    desc: 'The storefront flows from product selection to the shopping bag. Separately, the order API validates a request and commits stock changes in MySQL. The two are separate implementations.',
    zones: [{ label: 'Storefront', y: 36 }, { label: 'Separate order API', y: 196 }],
    boundary: { y: 166, text: 'Separate implementations — no deployed connection is claimed' },
    nodes: [
      { id: 'a', x: 40, y: 56, w: 200, title: 'Product', detail: 'Select a finish' },
      { id: 'b', x: 340, y: 56, w: 200, title: 'Bag', detail: 'Prepare delivery or pickup details' },
      { id: 'c', x: 40, y: 216, w: 200, title: 'Order API', detail: 'Validate the request' },
      { id: 'd', x: 340, y: 216, w: 200, title: 'MySQL', detail: 'Commit order and stock together', accent: true },
    ],
    wires: ['M240 86H340', 'M240 246H340'],
    note: 'Pay-on-delivery or pay-on-pickup orders only; no online payment processing is claimed.',
  },
  infinity: {
    viewBox: '0 0 920 300', title: 'Inquiry, events and media workflow',
    desc: 'The public site records inquiries and reads events from Supabase. Authorized administrators manage events and upload images to Supabase Storage for the public gallery.',
    nodes: [
      { id: 'a', x: 20, y: 110, w: 170, title: 'Public site', detail: 'Inquiry + events' },
      { id: 'b', x: 270, y: 110, w: 190, title: 'Supabase database', detail: 'Events + inquiries' },
      { id: 'c', x: 540, y: 28, w: 190, title: 'Admin + Auth', detail: 'Protected operations', accent: true },
      { id: 'd', x: 540, y: 192, w: 190, title: 'Supabase Storage', detail: 'Event images' },
      { id: 'e', x: 780, y: 110, w: 130, title: 'Gallery', detail: 'Event presentation' },
    ],
    wires: ['M190 140H270', 'M460 140H500V58H540', 'M635 88V192', 'M730 222H755V140H780', 'M460 140H780'],
    note: 'Inquiry and event records use Supabase; authorized admin workflows manage event media for the public gallery. Not an application screenshot.',
  },
  metrosync: {
    viewBox: '0 0 920 300', title: 'Dispatcher announcement to station displays',
    desc: 'A dispatcher publishes through the protected Express API; Socket.IO delivers the announcement to viewers in the matching station room only.',
    nodes: [
      { id: 'a', x: 20, y: 112, w: 160, title: 'Dispatcher', detail: 'Authenticated publish' },
      { id: 'b', x: 250, y: 112, w: 160, title: 'Express API', detail: 'Validate + publish', accent: true },
      { id: 'c', x: 500, y: 24, w: 150, title: 'Station room A', detail: 'Room: station-a' },
      { id: 'd', x: 500, y: 112, w: 150, title: 'Station room B', detail: 'Matching room', accent: true },
      { id: 'e', x: 500, y: 200, w: 150, title: 'Station room C', detail: 'Room: station-c' },
      { id: 'f', x: 740, y: 112, w: 170, title: 'Passenger displays', detail: 'Matching room only' },
    ],
    wires: ['M180 142H250', 'M410 142H455V54H500', 'M410 142H500', 'M410 142H455V230H500', 'M650 142H740'],
    note: 'Source-based architecture drawing; an announcement reaches viewers in its matching station room.',
  },
  api: {
    viewBox: '0 0 940 190', title: 'HTTP request to persisted resource',
    desc: 'Endpoints, ObjectId validation, controllers, Mongoose models and MongoDB, in request order.',
    nodes: [
      { id: 'a', x: 10, y: 60, w: 150, title: 'Endpoints', detail: 'Products + cart' },
      { id: 'b', x: 200, y: 60, w: 160, title: 'Validation', detail: 'Check ObjectId', accent: true },
      { id: 'c', x: 400, y: 60, w: 160, title: 'Controllers', detail: 'Coordinate request' },
      { id: 'd', x: 600, y: 60, w: 160, title: 'Mongoose', detail: 'Product + cart item' },
      { id: 'e', x: 800, y: 60, w: 130, title: 'MongoDB', detail: 'Persisted records' },
    ],
    wires: ['M160 90H200', 'M360 90H400', 'M560 90H600', 'M760 90H800'],
    note: 'Static, source-based drawing; not a live API console.',
  },
};

const AR_MAPS = {
  ipanel: {
    ...MAPS.ipanel,
    title: 'من اختيار الإصدار إلى الطلب والمخزون',
    desc: 'تنتقل واجهة المتجر من اختيار المنتج إلى السلة، بينما تتحقق API منفصلة وتنفذ تغييرات المخزون في MySQL. التنفيذان منفصلان.',
    zones: [{ label: 'واجهة المتجر', y: 36 }, { label: 'API الطلبات المنفصلة', y: 196 }],
    boundary: { y: 166, text: 'تنفيذان منفصلان — لا يُدعى وجود اتصال منشور' },
    nodes: [
      { id:'a', x:40, y:56, w:200, title:'المنتج', detail:'اختر الخامة' },
      { id:'b', x:340, y:56, w:200, title:'السلة', detail:'جهّز تفاصيل التوصيل أو الاستلام' },
      { id:'c', x:40, y:216, w:200, title:'API الطلبات', detail:'تحقق من الطلب' },
      { id:'d', x:340, y:216, w:200, title:'MySQL', detail:'احفظ الطلب والمخزون معًا', accent:true },
    ],
    note: 'طلبات بالدفع عند التوصيل أو الاستلام فقط؛ لا يُدعى وجود دفع إلكتروني.',
  },
  infinity: {
    ...MAPS.infinity,
    title: 'سير الاستفسارات والفعاليات والوسائط',
    desc: 'يسجل الموقع العام الاستفسارات ويعرض الفعاليات من Supabase. يدير المسؤولون المصرح لهم الفعاليات ويرفعون الصور إلى Supabase Storage للمعرض العام.',
    nodes: [
      { id:'a', x:20, y:110, w:170, title:'الموقع العام', detail:'استفسار + فعاليات' },
      { id:'b', x:270, y:110, w:190, title:'قاعدة Supabase', detail:'فعاليات + استفسارات' },
      { id:'c', x:540, y:28, w:190, title:'الإدارة والمصادقة', detail:'عمليات محمية', accent:true },
      { id:'d', x:540, y:192, w:190, title:'Supabase Storage', detail:'صور الفعاليات' },
      { id:'e', x:780, y:110, w:130, title:'المعرض', detail:'عرض الفعاليات' },
    ],
    note: 'تستخدم الاستفسارات والفعاليات Supabase؛ تدير الإدارة المصرح لها وسائل المعرض العام.',
  },
  metrosync: {
    ...MAPS.metrosync,
    title: 'من مسؤول النشر إلى شاشات المحطات',
    desc: 'ينشر المسؤول عبر Express API محمي؛ يوصل Socket.IO الإعلان لمشاهدين غرفة المحطة المطابقة فقط.',
    nodes: [
      { id:'a', x:20, y:112, w:160, title:'مسؤول النشر', detail:'نشر موثق' },
      { id:'b', x:250, y:112, w:160, title:'Express API', detail:'تحقق ونشر', accent:true },
      { id:'c', x:500, y:24, w:150, title:'غرفة المحطة A', detail:'station-a' },
      { id:'d', x:500, y:112, w:150, title:'غرفة المحطة B', detail:'الغرفة المطابقة', accent:true },
      { id:'e', x:500, y:200, w:150, title:'غرفة المحطة C', detail:'station-c' },
      { id:'f', x:740, y:112, w:170, title:'شاشات الركاب', detail:'الغرفة المطابقة فقط' },
    ],
    note: 'رسم معماري مبني على المادة المصدرية؛ يصل الإعلان لمشاهدين الغرفة المطابقة فقط.',
  },
  api: {
    ...MAPS.api,
    title: 'من طلب HTTP إلى المورد المخزن',
    desc: 'مسارات المنتجات والسلة والتحقق ومتحكمات الطلب ونماذج Mongoose وMongoDB، بالترتيب.',
    nodes: [
      { id:'a', x:10, y:60, w:150, title:'المسارات', detail:'المنتجات والسلة' },
      { id:'b', x:200, y:60, w:160, title:'التحقق', detail:'فحص ObjectId', accent:true },
      { id:'c', x:400, y:60, w:160, title:'المتحكمات', detail:'تنسيق الطلب' },
      { id:'d', x:600, y:60, w:160, title:'Mongoose', detail:'منتج وعناصر سلة' },
      { id:'e', x:800, y:60, w:130, title:'MongoDB', detail:'سجلات مخزنة' },
    ],
    note: 'رسم ثابت مبني على الشفرة، وليس طرفًا مباشرًا مع API.',
  },
};

export default function ArchitectureMap({ variant }) {
  const ref = useRef(null);
  const { isArabic } = useLanguage();
  const map = isArabic ? AR_MAPS[variant] : MAPS[variant];
  const viewBoxWidth = Number(map.viewBox.split(' ')[2]);

  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.classList.add('is-in'); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('is-in'); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el); return () => io.disconnect();
  }, []);

  return (
    <figure className="archmap" ref={ref}>
      <div className="archmap__scroll">
        <svg viewBox={map.viewBox} role="img" aria-labelledby={`${variant}-am-t ${variant}-am-d`} className="archmap__svg">
          <title id={`${variant}-am-t`}>{map.title}</title>
          <desc id={`${variant}-am-d`}>{map.desc}</desc>
          {map.zones?.map((z) => <text key={z.label} className="archmap__zone" x={isArabic ? viewBoxWidth - 40 : 40} y={z.y} textAnchor="start" direction={isArabic ? 'rtl' : 'ltr'}>{z.label}</text>)}
          {map.boundary && (
            <g>
              <path className="archmap__boundary" d={`M0 ${map.boundary.y}H${viewBoxWidth}`} />
              <text className="archmap__zone archmap__zone--b" x={isArabic ? 0 : viewBoxWidth} y={map.boundary.y - 8} textAnchor={isArabic ? 'start' : 'end'} direction={isArabic ? 'rtl' : 'ltr'}>{map.boundary.text}</text>
            </g>
          )}
          <g transform={isArabic ? `translate(${viewBoxWidth} 0) scale(-1 1)` : undefined}>
            {map.wires.map((d) => <path key={d} className="archmap__wire" pathLength="1" d={d} />)}
          </g>
          {map.nodes.map((n) => (
            <g key={n.id} className={`archmap__node ${n.accent ? 'is-accent' : ''}`} transform={`translate(${isArabic ? viewBoxWidth - n.x - n.w : n.x} ${n.y})`}>
              <rect width={n.w} height="60" />
              <path className="archmap__tick" d={isArabic ? `M${n.w} 0h-10M${n.w} 0v10` : 'M0 0h10M0 0v10'} />
              <text className="archmap__title" x={isArabic ? n.w - 14 : 14} y="26" textAnchor="start" direction={isArabic ? 'rtl' : 'ltr'}>{n.title}</text>
              <text className="archmap__detail" x={isArabic ? n.w - 14 : 14} y="45" textAnchor="start" direction={isArabic ? 'rtl' : 'ltr'}>{n.detail}</text>
            </g>
          ))}
        </svg>
      </div>
      <figcaption className="mono archmap__note">{map.note}</figcaption>
    </figure>
  );
}
