function MetroModel({ project }) {
  const stages = [
    ['01', 'Passenger view', 'Choose a station and receive its announcements without refreshing.'],
    ['02', 'Station room', 'Socket.IO delivers updates only to the matching station audience.'],
    ['03', 'Dispatcher tools', 'An authenticated request publishes an announcement and updates presence.'],
  ];

  return (
    <div className="project-evidence project-evidence--metro">
      <figure className="project-map" data-reveal>
        <div className="project-evidence__heading">
          <span className="eyebrow eyebrow--light">Geographic reference</span>
          <span>CAIRO / METRO</span>
        </div>
        <img src={project.visuals[0].src} alt={project.visuals[0].alt} loading="lazy" decoding="async" />
        <p className="project-map__legend">Station names are shown in Arabic and English.</p>
        <figcaption>{project.visuals[0].caption}</figcaption>
      </figure>

      <div className="metro-model">
        <div className="project-evidence__heading">
          <span className="eyebrow eyebrow--light">Verified event model</span>
          <span>SOCKET.IO / STATION ROOMS</span>
        </div>
        <ol>
          {stages.map(([index, label, detail]) => (
            <li key={index}>
              <span>{index}</span>
              <div><strong>{label}</strong><p>{detail}</p></div>
            </li>
          ))}
        </ol>
        <p className="project-evidence__disclosure">Source-based interaction model; not a screenshot of the passenger or dispatcher interface.</p>
      </div>
    </div>
  );
}

function ApiModel({ project }) {
  const productRoutes = project.endpoints.filter((endpoint) => endpoint.path.includes('/products'));
  const cartRoutes = project.endpoints.filter((endpoint) => endpoint.path.includes('/cart'));

  return (
    <div className="project-evidence project-evidence--api">
      <div className="api-blueprint">
        <div className="project-evidence__heading">
          <span className="eyebrow">Route &amp; data model</span>
          <span>EXPRESS / MONGOOSE</span>
        </div>
        <div className="api-blueprint__models">
          <div><span>MODEL / 01</span><strong>Product</strong><small>Product record</small></div>
          <i aria-hidden="true">↔</i>
          <div><span>MODEL / 02</span><strong>Cart item</strong><small>References a product</small></div>
        </div>
        <div className="api-blueprint__groups">
          {[
            ['Products', productRoutes],
            ['Cart', cartRoutes],
          ].map(([label, endpoints]) => (
            <section key={label} aria-label={`${label} routes`}>
              <h3>{label}</h3>
              <ul>
                {endpoints.map((endpoint) => (
                  <li key={`${endpoint.method}-${endpoint.path}`}>
                    <span>{endpoint.method}</span><code>{endpoint.path}</code>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <p className="project-evidence__disclosure">Route names and model relationships are transcribed from the project source; this is a static reference, not a live API console.</p>
      </div>
    </div>
  );
}

export default function ProjectVisuals({ project }) {
  if (project.visualKind === 'metro-flow') return <MetroModel project={project} />;
  if (project.visualKind === 'api-map') return <ApiModel project={project} />;

  return (
    <div className={`project-gallery ${project.id === 'infinity-cts' ? 'project-gallery--infinity' : 'project-gallery--ipanel'}`}>
      {project.visuals.map((visual, index) => (
        <figure className={`project-gallery__item project-gallery__item--${index + 1}`} key={visual.src} data-reveal>
          <div className="project-gallery__frame">
            <img
              src={visual.src}
              alt={visual.alt}
              data-parallax={project.id === 'ipanel' && index === 0 ? 'subtle' : undefined}
              loading="lazy"
              decoding="async"
            />
            <span className="project-gallery__index">0{index + 1} / PROJECT MATERIAL</span>
          </div>
          <figcaption>{visual.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}
