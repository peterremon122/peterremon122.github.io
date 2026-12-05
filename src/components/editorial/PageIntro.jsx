export default function PageIntro({ index, title, description, variant = 'paper', aside }) {
  return (
    <header className={`page-intro page-intro--${variant}`} data-reveal>
      <div className="page-intro__inner">
        <div className="page-intro__top">
          <span className="eyebrow"><span aria-hidden="true">/</span> {index}</span>
          {aside && <span className="page-intro__aside">{aside}</span>}
        </div>
        <div className="page-intro__composition">
          <h1 className="page-intro__title">{title}</h1>
          {description && <p className="page-intro__description">{description}</p>}
        </div>
        <span className="page-intro__index-mark" aria-hidden="true">{index.slice(0, 2)}</span>
      </div>
    </header>
  );
}
