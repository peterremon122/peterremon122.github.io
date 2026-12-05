import LocalizedLink from '../components/LocalizedLink.jsx';
import PageHead from '../components/editorial/PageHead';
import ContactClosing from '../components/editorial/ContactClosing';
import BrandMark from '../components/ui/BrandMark';
import { ArrowUpRight } from '../components/ui/Icons';
import { PROFILE, PROJECTS } from '../data/portfolioData';
import styles from './About.module.css';
import { useLanguage } from '../i18n/LanguageContext';
import { getLocalizedProject } from '../i18n/translations';

const PRACTICE = [
  { index: '01', label: 'Interface', detail: 'React · JavaScript · semantic HTML · responsive CSS' },
  { index: '02', label: 'Application', detail: 'Node.js · Express · REST APIs · Socket.IO' },
  { index: '03', label: 'Data', detail: 'MySQL · MongoDB · Supabase' },
  { index: '04', label: 'Quality', detail: 'Readable boundaries · validation · focused tests' },
];

export default function About() {
  const { isArabic } = useLanguage();
  const practice = isArabic ? [
    { index:'01', label:'الواجهة', detail:'React · JavaScript · HTML دلالي · CSS متجاوب' },
    { index:'02', label:'التطبيق', detail:'Node.js · Express · REST APIs · Socket.IO' },
    { index:'03', label:'البيانات', detail:'MySQL · MongoDB · Supabase' },
    { index:'04', label:'الجودة', detail:'حدود واضحة · تحقق · اختبارات مركزة' },
  ] : PRACTICE;
  return (
    <main id="main-content" className="page-main about-page">
      <PageHead
        index={isArabic ? 'نبذة' : 'The developer'} aside={isArabic ? 'واجهة / تطبيق / بيانات' : 'Interface / Application / Data'}
        title={isArabic ? 'مطوّر يهتم بأن تعمل الأجزاء معًا.' : 'I like the part where everything connects.'}
        description={isArabic ? 'بيتر ريمون · مطوّر React وJavaScript للواجهات والتطبيقات · مصر' : 'Peter Remon · Frontend & Fullstack JavaScript Developer · Based in Egypt'}
      >
        <div className="page-head__scene about-mono">
          <div className={styles.markStage} role="img" aria-label={isArabic ? 'شعار بيتر ريمون الهندسي PR' : 'Peter Remon geometric PR monogram'}>
            <BrandMark className={styles.brandSvg} />
          </div>
        </div>
      </PageHead>

      <section className="wrap manifesto section" aria-labelledby="manifesto-title">
        <p className="mark mono" data-reveal="fade">{isArabic ? 'أسلوب العمل' : 'The point of view'}</p>
        <h2 id="manifesto-title" className="manifesto__title" data-reveal="mask">{isArabic ? <>الوضوح قبل التعقيد. <em>والنتيجة قبل الزخرفة.</em></> : <>Build the thing people need. <em>Then make it understandable.</em></>}</h2>
        <div className="manifesto__copy">
          <p className="lead">{isArabic ? 'أنا بيتر، مطوّر React وNode وExpress مقيم في مصر. أعمل على الواجهة والخلفية وقواعد البيانات، وأربط كل جزء بهدف واضح للمشروع.' : `I’m Peter, a full-stack web developer based in ${PROFILE.location}. My work spans React interfaces, Node and Express services, and the databases that support them.`}</p>
          <p>{isArabic ? 'أعرف متى يكون الحل بسيطًا ومتى يحتاج إلى بنية إضافية. لذلك أبني تدفقات مباشرة وكودًا يمكن لفريق آخر فهمه وتطويره.' : 'I enjoy taking a project from its first questions through its structure, working flows and implementation. I value clear communication, small decisions made deliberately and code another person can follow.'}</p>
          <p>{isArabic ? 'أوضح في دراسات المشروعات ما نفذته وما لم يكتمل وما يعتمد على تكامل إضافي.' : 'The case studies distinguish working features from simulated integrations and show where the supplied project evidence sets a limit.'}</p>
        </div>
      </section>

      <section className="wrap layers section" aria-labelledby="layers-title">
        <header className="layers__head">
          <p className="mark mono" data-reveal="fade">{isArabic ? 'مجالاتي' : 'A connected practice'}</p>
          <h2 id="layers-title" className="h-section" data-reveal="mask">{isArabic ? <>واجهة سهلة. <em>ونظام يعمل وراءها.</em></> : <>One product. <em>Several layers.</em></>}</h2>
          <p className="lead">{isArabic ? 'أربط تجربة المستخدم بما يحدث في التطبيق والخلفية، دون فصل الهندسة عن هدف المشروع.' : 'The portfolio is built around the relationship between the user-facing experience and the systems that keep it working.'}</p>
        </header>
        <ol className="layers__list">
          {practice.map((item) => (
            <li key={item.index}>
              <span className="mono">{item.index}</span>
              <strong>{item.label}</strong>
              <p className="mono">{item.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap discreet" aria-labelledby="discreet-title">
        <div>
          <p className="mark mono" data-reveal="fade">{isArabic ? 'الخصوصية' : 'Collaboration'}</p>
          <h2 id="discreet-title" className="h-section" data-reveal="mask">{isArabic ? 'بعض الأعمال تبقى خارج العرض.' : 'Good work can stay discreet.'}</h2>
        </div>
        <div className="discreet__copy">
          <p>{isArabic ? 'نفذت عملاً مدفوعًا لعميل مقيم في كندا. أبقي هوية العميل وتفاصيله الخاصة خارج المعرض.' : 'I have taken on paid freelance work in collaboration with a client based in Canada. I keep their identity and private project details confidential, so I do not present that work as a public case study.'}</p>
          <LocalizedLink className="link" to="/contact">{isArabic ? 'ناقش مشروعك' : 'Talk through a project'} <ArrowUpRight className="link__arrow" /></LocalizedLink>
        </div>
      </section>

      <section className="wrap inpractice section" aria-labelledby="inpractice-title">
        <header>
          <p className="mark mono" data-reveal="fade">{isArabic ? 'أعمال مثبتة' : 'In practice'}</p>
          <h2 id="inpractice-title" className="h-section" data-reveal="mask">{isArabic ? <>شفرة ومخرجات. <em>لا كلامًا عامًا فقط.</em></> : <>Read the work, <em>not just the claims.</em></>}</h2>
          <p className="lead">{isArabic ? 'كل دراسة توضح النطاق المنفذ والتقنيات وحدود الأدلة المتاحة.' : 'Each project records the implemented scope, source-backed decisions and the boundaries that matter to an honest handover.'}</p>
        </header>
        <nav className="inpractice__links" aria-label={isArabic ? 'دراسات مشروعات مختارة' : 'Featured project case studies'}>
          {[PROJECTS.ipanel, PROJECTS.metrosync].map((sourceProject) => {
            const project = getLocalizedProject(isArabic ? 'ar' : 'en', sourceProject);
            return (
            <LocalizedLink to={`/work/${project.id}`} key={project.id}>
              <span className="mono">{project.index} / {project.category}</span>
              <strong>{project.title}</strong>
              <ArrowUpRight />
            </LocalizedLink>
            );
          })}
          <LocalizedLink to="/credentials">
            <span className="mono">{isArabic ? 'الدليل والتحقق' : 'Evidence and verification'}</span>
            <strong>{isArabic ? 'استعرض الشهادات' : 'Browse credentials'}</strong>
            <ArrowUpRight />
          </LocalizedLink>
        </nav>
      </section>

      <ContactClosing eyebrow={isArabic ? 'نتعاون معًا' : 'Work together'} title={isArabic ? 'لنجد معًا خطوة البداية المناسبة.' : 'Let’s find a good first step.'} />
    </main>
  );
}
