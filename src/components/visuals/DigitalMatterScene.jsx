import { useEffect, useRef, useState } from 'react';

const COMPOSITION_LABELS = {
  ipanel: 'COMMERCE / FORMATION',
  infinity: 'EVENT / ARCHITECTURE',
  metrosync: 'TRANSIT / SIGNAL NETWORK',
  api: 'API / DATA JOURNEY',
};

export default function DigitalMatterScene({ composition, caption, stages }) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let active = false;
    let cancelled = false;
    let loading = false;
    let engine = null;

    const initialize = async () => {
      if (!active || loading || engine || cancelled) return;
      loading = true;
      try {
        const { createDigitalMatterScene } = await import('../../visuals/digitalMatterEngine.js');
        if (cancelled) return;
        engine = createDigitalMatterScene(canvasRef.current, composition, {
          mobile: window.matchMedia('(max-width: 600px)').matches,
          reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          onContextLost: () => setStatus('fallback'),
        });
        setStatus('ready');
        engine.resume();
      } catch (error) {
        if (cancelled) return;
        console.error(`Digital Matter WebGL scene unavailable (${composition}).`, error);
        setStatus('fallback');
      }
    };

    const observer = typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          active = entry.isIntersecting;
          if (active) initialize();
          else engine?.pause();
        });
      }, { rootMargin: '120px 0px' });

    if (observer) observer.observe(stageRef.current);
    else {
      active = true;
      initialize();
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
      engine?.dispose();
    };
  }, [composition]);

  return (
    <figure className={`digital-matter digital-matter--${composition}`}>
      <div className={`digital-matter__stage ${status === 'ready' ? 'is-ready' : ''}`} ref={stageRef} data-composition={composition}>
        <div className={`digital-matter__fallback digital-matter__fallback--${composition}`} aria-hidden="true">
          <span className="digital-matter__fallback-core" />
          <span className="digital-matter__fallback-orbit digital-matter__fallback-orbit--one" />
          <span className="digital-matter__fallback-orbit digital-matter__fallback-orbit--two" />
        </div>
        <canvas
          className={`digital-matter__canvas ${status === 'ready' ? 'is-ready' : ''}`}
          ref={canvasRef}
          aria-hidden="true"
        />
        <div className="digital-matter__hud" aria-hidden="true">
          <span className="digital-matter__eyebrow">{COMPOSITION_LABELS[composition]}</span>
          <span className="digital-matter__coordinates">FIELD / {status === 'ready' ? 'ACTIVE' : 'ASSEMBLY'}</span>
          <ol>
            {stages.map((stage, index) => (
              <li key={stage}><span>0{index + 1}</span>{stage}</li>
            ))}
          </ol>
        </div>
        {status === 'fallback' && (
          <span className="digital-matter__fallback-note" role="status">
            Static scene shown; WebGL is unavailable in this browser.
          </span>
        )}
      </div>
      <figcaption className="digital-matter__caption">
        <span>{caption}</span>
        <span>PROCEDURAL 3D / THREE.JS</span>
      </figcaption>
    </figure>
  );
}
