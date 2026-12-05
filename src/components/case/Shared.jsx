import LocalizedLink from '../LocalizedLink.jsx';
import { PROJECT_ORDER } from '../../data/portfolioData';
import { ArrowUpRight } from '../ui/Icons';
import { useLanguage } from '../../i18n/LanguageContext';

export function ProjectLinks({ project }) {
  const { isArabic } = useLanguage();
  return (
    <div className="case-links">
      {project.demoUrl && (
        <a className="btn" href={project.demoUrl} target="_blank" rel="noreferrer">
          {project.demoLabel || (isArabic ? 'افتح المشروع المباشر' : 'Open live project')} <ArrowUpRight className="btn__arrow" />
        </a>
      )}
      {project.repositoryUrl && (
        <a className="link" href={project.repositoryUrl} target="_blank" rel="noreferrer">
          {project.repositoryLabel || (isArabic ? 'عرض الشفرة' : 'View source')} <ArrowUpRight className="link__arrow" />
        </a>
      )}
    </div>
  );
}

export function CaseMeta({ project }) {
  const { isArabic } = useLanguage();
  return (
    <p className="case-meta mono">
      <span className="mark">{isArabic ? `دراسة مشروع ${project.index}` : `Case study ${project.index}`}</span>
      <span>{project.category}</span>
    </p>
  );
}

export function CaseFacts({ project }) {
  const { isArabic } = useLanguage();
  return (
    <section className="wrap case-facts" aria-label={isArabic ? `ملخص مشروع ${project.title}` : `${project.title} project summary`}>
      <div><span className="mono">{isArabic ? 'التخصص' : 'Discipline'}</span><strong>{project.category}</strong></div>
      <div><span className="mono">{isArabic ? 'الدور' : 'Role'}</span><strong>{isArabic ? 'تنفيذ مستقل · بيتر ريمون' : 'Independent implementation · Peter Remon'}</strong></div>
      <div><span className="mono">{isArabic ? 'التقنيات' : 'Stack'}</span><strong>{project.technologies.slice(0, 4).join(' / ')}</strong></div>
    </section>
  );
}

export function CaseBrief({ project, note }) {
  const { isArabic } = useLanguage();
  return (
    <section className="wrap case-brief section" aria-labelledby={`${project.id}-brief`}>
      <p className="mark mono case-brief__mark" data-reveal="fade">{isArabic ? 'ملخص المشروع' : 'The brief'}</p>
      <h2 id={`${project.id}-brief`} className="case-brief__premise h-section" data-reveal="mask">{note.premise}</h2>
      <div className="case-brief__cols">
        <div><h3 className="mono">{isArabic ? 'السياق' : 'The setting'}</h3><p>{project.context}</p></div>
        <div><h3 className="mono">{isArabic ? 'الاحتياج' : 'The need'}</h3><p>{project.problem}</p></div>
        <div><h3 className="mono">{isArabic ? 'الغرض' : 'Purpose'}</h3><p>{project.purpose}</p></div>
      </div>
    </section>
  );
}

export function CaseProof({ project }) {
  const { isArabic } = useLanguage();
  return (
    <section className="wrap case-proof section" aria-labelledby={`${project.id}-proof`}>
      <header className="case-proof__head">
        <p className="mark mono" data-reveal="fade">{isArabic ? 'النطاق المؤكد' : 'Verified scope'}</p>
        <h2 id={`${project.id}-proof`} className="h-section" data-reveal="mask">{isArabic ? 'ما تؤكده مواد المشروع.' : 'What the project source confirms.'}</h2>
        <p className="lead">{isArabic ? 'تقتصر الوظائف والادعاءات على المواد المتاحة لدراسة هذا المشروع.' : 'Functionality and claims are limited to the project materials available for this case study.'}</p>
      </header>
      <ul className="case-proof__list">
        {project.features.map((feature) => <li key={feature}><p>{feature}</p></li>)}
      </ul>
    </section>
  );
}

export function CaseArchitecture({ project, note }) {
  const { isArabic } = useLanguage();
  return (
    <section className="case-architecture section" aria-labelledby={`${project.id}-architecture`}>
      <div className="wrap case-architecture__grid">
        <header>
          <p className="mark mono" data-reveal="fade">{isArabic ? 'البنية' : 'Architecture'}</p>
          <h2 id={`${project.id}-architecture`} className="h-section" data-reveal="mask">{isArabic ? 'البنية التي تدعم التجربة.' : 'The structure behind the experience.'}</h2>
          <p className="lead">{project.contribution}</p>
        </header>
        <ol className="case-architecture__layers">
          {project.architecture.map((layer, i) => (
            <li key={layer.label}>
              <span className="mono">{isArabic ? `طبقة ${i + 1}` : `Layer ${i + 1}`}</span>
              <h3>{layer.label}</h3>
              <p>{layer.detail}</p>
            </li>
          ))}
        </ol>
        <aside className="case-architecture__bounds">
          <h3 className="mono">{isArabic ? 'الحدود مهمة' : 'Boundaries matter'}</h3>
          <p>{note.boundary}</p>
        </aside>
      </div>
    </section>
  );
}

export function CaseDecisions({ project }) {
  const { isArabic } = useLanguage();
  return (
    <section className="wrap case-decisions section" aria-labelledby={`${project.id}-decisions`}>
      <h2 id={`${project.id}-decisions`} className="h-section" data-reveal="mask">{isArabic ? 'قرارات تصنع منتجًا موثوقًا.' : 'Choices that shape a dependable product.'}</h2>
      <ul className="case-decisions__list">
        {project.decisions.map((d) => <li key={d}><p>{d}</p></li>)}
      </ul>
    </section>
  );
}

export function CaseStack({ project }) {
  const { isArabic } = useLanguage();
  return (
    <section className="wrap case-stack" aria-labelledby={`${project.id}-stack`}>
      <h2 id={`${project.id}-stack`} className="h-section">{isArabic ? 'مجموعة التقنيات المستخدمة.' : 'The working stack.'}</h2>
      <ul className="tags" aria-label={isArabic ? 'التقنيات المستخدمة' : 'Technologies used'}>
        {project.technologies.map((t) => <li key={t}>{t}</li>)}
      </ul>
    </section>
  );
}

export function CasePager({ project }) {
  const { isArabic } = useLanguage();
  const index = PROJECT_ORDER.findIndex((item) => item.id === project.id);
  const previous = PROJECT_ORDER[index - 1];
  const next = PROJECT_ORDER[index + 1];
  return (
    <nav className="wrap case-pager" aria-label={isArabic ? 'دراسات مشاريع أخرى' : 'Other project case studies'}>
      {previous ? (
        <LocalizedLink to={`/work/${previous.id}`}><span className="mono">{isArabic ? 'دراسة المشروع السابقة' : 'Previous case study'}</span><strong>{previous.title}</strong></LocalizedLink>
      ) : <span />}
      {next && <LocalizedLink to={`/work/${next.id}`} className="case-pager__next"><span className="mono">{isArabic ? 'دراسة المشروع التالية' : 'Next case study'}</span><strong>{next.title}</strong></LocalizedLink>}
    </nav>
  );
}

export function StepTabs({ steps, active, onSelect, label }) {
  return (
    <div className="steptabs" role="group" aria-label={label}>
      {steps.map(([index, name, detail], i) => (
        <button
          key={index} type="button" className="steptabs__tab" aria-pressed={active === i}
          onClick={() => onSelect(i)}
        >
          <span className="mono">{index}</span>
          <strong>{name}</strong>
          <small>{detail}</small>
        </button>
      ))}
    </div>
  );
}
