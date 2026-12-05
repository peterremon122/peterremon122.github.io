export default function PageHead({ index, aside, title, description, children, className = '' }) {
  return (
    <header className={`page-head wrap ${className}`.trim()}>
      <div className="page-head__copy">
        <p className="page-head__meta mono">
          <span className="mark">{index}</span>
          {aside && <span className="page-head__aside">{aside}</span>}
        </p>
        <h1 className="h-page page-head__title" data-reveal="mask">{title}</h1>
        {description && <p className="lead page-head__lead">{description}</p>}
      </div>
      {children}
    </header>
  );
}
