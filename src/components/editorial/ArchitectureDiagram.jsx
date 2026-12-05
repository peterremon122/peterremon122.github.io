import { useRef, useState } from 'react';
import { MOTION, gsap, scrollScene, useGSAP } from '../../motion/motion';

const VARIANTS = {
  ipanel: {
    title: 'Variant choice to order and inventory',
    subtitle: 'Storefront and API are separate implementations',
    nodes: [
      ['Product', 'Select a finish', 74, 54],
      ['Bag', 'Prepare details', 286, 54],
      ['Order API', 'Validate request', 74, 184],
      ['MySQL', 'Commit stock', 286, 184],
    ],
    wires: ['M240 82H286', 'M240 212H286'],
    signals: [{ x: 240, y: 82 }, { x: 240, y: 212 }],
    note: 'No deployed connection between the storefront and API is claimed.',
  },
  infinity: {
    title: 'Inquiry, events and media workflow',
    subtitle: 'Supabase database, authorization and media storage',
    nodes: [
      ['Public site', 'Inquiry + events', 42, 88],
      ['Supabase DB', 'Events + inquiries', 240, 88],
      ['Admin + Auth', 'Protected operations', 450, 25],
      ['Supabase Storage', 'Event images', 450, 150],
      ['Public gallery', 'Event presentation', 810, 88],
    ],
    wires: [
      'M158 118H240',
      'M356 118H810',
      'M450 55H420V118H356',
      'M508 85V150',
      'M566 180H700V118H810',
    ],
    signals: [{ x: 158, y: 118 }, { x: 356, y: 118 }, { x: 566, y: 180 }],
    note: 'Inquiry and event records use Supabase; authorized admin workflows manage event media in Storage for the public gallery. Not an application screenshot.',
  },
  metrosync: {
    title: 'Dispatcher announcement to station displays',
    subtitle: 'Socket.IO station-room delivery',
    nodes: [
      ['Dispatcher', 'Authenticated publish', 44, 92],
      ['Express API', 'Validate + publish', 250, 92],
      ['Station A', 'Room: station-a', 500, 10],
      ['Station B', 'Room: station-b', 500, 93],
      ['Station C', 'Room: station-c', 500, 176],
      ['Passenger displays', 'Matching room only', 732, 93],
    ],
    wires: [
      'M160 122H250',
      'M366 122H430V39H500',
      'M366 122H500',
      'M366 122H430V205H500',
      'M616 122H732',
    ],
    signals: [{ x: 160, y: 122 }],
    note: 'Source-based architecture visualization; an announcement reaches viewers in its matching station room.',
  },
  api: {
    title: 'HTTP request to persisted resource',
    subtitle: 'Express, validation middleware and MongoDB models',
    nodes: [
      ['Endpoints', 'Products + cart', 54, 108],
      ['Validation', 'Check ObjectId', 252, 108],
      ['Controllers', 'Coordinate request', 450, 108],
      ['Mongoose', 'Product + cart item', 648, 108],
      ['MongoDB', 'Persisted records', 846, 108],
    ],
    wires: ['M170 138H252', 'M368 138H450', 'M566 138H648', 'M764 138H846'],
    signals: [{ x: 170, y: 138 }],
    note: 'Static source-based architecture visualization; not a live API console.',
  },
};

function DiagramSvg({ variant, diagram, selectedSample }) {
  if (variant === 'ipanel') {
    return (
      <svg viewBox="0 0 640 258" role="img" aria-labelledby="ipanel-diagram-title ipanel-diagram-desc">
        <title id="ipanel-diagram-title">{diagram.title}</title>
        <desc id="ipanel-diagram-desc">Illustrative storefront finish and bag flow, followed by a separately implemented order API and inventory flow.</desc>
        <text className="architecture-svg__caption" x="30" y="24">STOREFRONT</text>
        <text className="architecture-svg__caption" x="30" y="155">SEPARATE API</text>
        <path className="architecture-svg__wire" pathLength="1" d={diagram.wires[0]} />
        <path className="architecture-svg__wire" pathLength="1" d={diagram.wires[1]} />
        <path className="architecture-svg__boundary" d="M22 133H618" />
        {diagram.nodes.map(([title, detail, x, y]) => (
          <g className="architecture-svg__node" key={title} transform={`translate(${x} ${y})`}>
            <rect width="166" height="58" />
            <text className="architecture-svg__title" x="12" y="24">{title}</text>
            <text className="architecture-svg__detail" x="12" y="43">
              {title === 'Product' ? `Finish sample ${selectedSample}` : detail}
            </text>
          </g>
        ))}
        {diagram.signals.map((signal, index) => (
          <circle className="architecture-svg__signal" data-signal key={index} cx={signal.x} cy={signal.y} r="5" />
        ))}
      </svg>
    );
  }

  if (variant === 'metrosync') {
    return (
      <svg viewBox="0 0 900 270" role="img" aria-labelledby="metro-diagram-title metro-diagram-desc">
        <title id="metro-diagram-title">{diagram.title}</title>
        <desc id="metro-diagram-desc">A dispatcher publishes through the protected API, and Socket.IO delivers an announcement through the selected station room to passenger displays.</desc>
        {diagram.wires.map((wire, index) => (
          <path className={`architecture-svg__wire ${index === 4 ? 'architecture-svg__wire--signal' : ''}`} pathLength="1" d={wire} key={wire} />
        ))}
        {diagram.nodes.map(([title, detail, x, y]) => (
          <g className={`architecture-svg__node ${title === 'Station B' ? 'architecture-svg__node--active' : ''}`} key={title} transform={`translate(${x} ${y})`}>
            <rect width={title === 'Passenger displays' ? 150 : 116} height="58" />
            <text className="architecture-svg__title" x="10" y="24">{title}</text>
            <text className="architecture-svg__detail" x="10" y="43">{detail}</text>
          </g>
        ))}
        {diagram.signals.map((signal, index) => (
          <circle className="architecture-svg__signal" data-signal key={index} cx={signal.x} cy={signal.y} r="5" />
        ))}
      </svg>
    );
  }

  if (variant === 'infinity') {
    return (
      <svg viewBox="0 0 1000 240" role="img" aria-labelledby="infinity-diagram-title infinity-diagram-desc">
        <title id="infinity-diagram-title">{diagram.title}</title>
        <desc id="infinity-diagram-desc">The public site records inquiries and reads event data from Supabase. Authorized administrators manage events and upload images to Supabase Storage for the public gallery.</desc>
        {diagram.wires.map((wire) => <path className="architecture-svg__wire" pathLength="1" d={wire} key={wire} />)}
        {diagram.nodes.map(([title, detail, x, y]) => (
          <g className={`architecture-svg__node ${title === 'Admin + Auth' ? 'architecture-svg__node--active' : ''}`} key={title} transform={`translate(${x} ${y})`}>
            <rect width="116" height="60" />
            <text className="architecture-svg__title" x="10" y="25">{title}</text>
            <text className="architecture-svg__detail" x="10" y="44">{detail}</text>
          </g>
        ))}
        {diagram.signals.map((signal, index) => (
          <circle className="architecture-svg__signal" data-signal key={index} cx={signal.x} cy={signal.y} r="5" />
        ))}
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 1000 220"
      role="img"
      aria-labelledby={`${variant}-diagram-title ${variant}-diagram-desc`}
    >
      <title id={`${variant}-diagram-title`}>{diagram.title}</title>
      <desc id={`${variant}-diagram-desc`}>Express resource endpoints pass identifier validation and controller operations before Mongoose reads or writes MongoDB records.</desc>
      {diagram.wires.map((wire) => <path className="architecture-svg__wire" pathLength="1" d={wire} key={wire} />)}
      {diagram.nodes.map(([title, detail, x, y]) => (
        <g className="architecture-svg__node" key={title} transform={`translate(${x} ${y})`}>
          <rect width="116" height="60" />
          <text className="architecture-svg__title" x="10" y="25">{title}</text>
          <text className="architecture-svg__detail" x="10" y="44">{detail}</text>
        </g>
      ))}
      {diagram.signals.map((signal, index) => (
        <circle className="architecture-svg__signal" data-signal key={index} cx={signal.x} cy={signal.y} r="5" />
      ))}
    </svg>
  );
}

export default function ArchitectureDiagram({ variant }) {
  const root = useRef(null);
  const [selectedSample, setSelectedSample] = useState('A');
  const diagram = VARIANTS[variant];

  useGSAP(() => {
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
      || window.matchMedia('(max-width: 600px)').matches
    ) return;

    const wires = gsap.utils.toArray('.architecture-svg__wire', root.current);
    const signals = gsap.utils.toArray('[data-signal]', root.current);
    gsap.set(wires, { strokeDasharray: 1, strokeDashoffset: 1, autoAlpha: 0.3 });
    gsap.set(signals, { autoAlpha: 0 });

    const timeline = gsap.timeline({
      scrollTrigger: scrollScene(root.current, { start: 'top 82%' }),
    });

    wires.forEach((wire, index) => {
      timeline.to(wire, {
        strokeDashoffset: 0,
        autoAlpha: 1,
        duration: 0.62,
        ease: MOTION.ease.signal,
      }, index * 0.12);
    });
    timeline.to(signals, { autoAlpha: 1, duration: 0.18, stagger: 0.12 }, 0.3);
    if (variant === 'ipanel') {
      timeline.to(signals[0], { attr: { cx: 286 }, duration: 0.34, ease: MOTION.ease.signal });
      timeline.to(signals[1], { attr: { cx: 286 }, duration: 0.34, ease: MOTION.ease.signal });
    } else if (variant === 'infinity') {
      timeline.to(signals[0], { attr: { cx: 240 }, duration: 0.32, ease: MOTION.ease.signal });
      timeline.to(signals[1], { attr: { cx: 450 }, duration: 0.36, ease: MOTION.ease.signal });
      timeline.to(signals[2], { attr: { cx: 700 }, duration: 0.38, ease: MOTION.ease.signal });
      timeline.to(signals[2], { attr: { cx: 810, cy: 118 }, duration: 0.4, ease: MOTION.ease.signal });
    } else if (variant === 'metrosync') {
      timeline.to(signals[0], { attr: { cx: 366, cy: 122 }, duration: 0.36, ease: MOTION.ease.signal });
      timeline.to(signals[0], { attr: { cx: 500, cy: 122 }, duration: 0.42, ease: MOTION.ease.signal });
      timeline.to(signals[0], { attr: { cx: 732, cy: 122 }, duration: 0.42, ease: MOTION.ease.signal });
    } else {
      timeline.to(signals[0], { attr: { cx: 252 }, duration: 0.3, ease: MOTION.ease.signal });
      timeline.to(signals[0], { attr: { cx: 450 }, duration: 0.32, ease: MOTION.ease.signal });
      timeline.to(signals[0], { attr: { cx: 648 }, duration: 0.32, ease: MOTION.ease.signal });
      timeline.to(signals[0], { attr: { cx: 846 }, duration: 0.32, ease: MOTION.ease.signal });
    }
    timeline.to(signals, { autoAlpha: 0, duration: 0.2 }, '+=0.18');
  }, { scope: root, dependencies: [variant], revertOnUpdate: true });

  return (
    <section className={`architecture-visualization architecture-visualization--${variant}`} ref={root} aria-labelledby={`${variant}-architecture-heading`}>
      <header className="architecture-visualization__header">
        <div>
          <span className="eyebrow eyebrow--light">Architecture visualization</span>
          <h3 id={`${variant}-architecture-heading`}>{diagram.title}</h3>
        </div>
        <span className="architecture-visualization__label">{diagram.subtitle}</span>
      </header>
      {variant === 'ipanel' && (
        <div className="architecture-visualization__samples" role="group" aria-label="Illustrative finish sample selection">
          <span>Variant study</span>
          {['A', 'B', 'C', 'D'].map((sample) => (
            <button
              className={selectedSample === sample ? 'is-selected' : ''}
              type="button"
              key={sample}
              aria-pressed={selectedSample === sample}
              onClick={() => setSelectedSample(sample)}
            >
              Sample {sample}
            </button>
          ))}
          <small>Illustrative selection · not a live storefront control</small>
        </div>
      )}
      <div className="architecture-visualization__canvas">
        <DiagramSvg variant={variant} diagram={diagram} selectedSample={selectedSample} />
      </div>
      <ol className="architecture-visualization__mobile-flow">
        {diagram.nodes.map(([title, detail], index) => (
          <li key={title}>
            <span>0{index + 1}</span>
            <div><strong>{title}</strong><small>{title === 'Product' ? `Finish sample ${selectedSample}` : detail}</small></div>
          </li>
        ))}
      </ol>
      <p className="architecture-visualization__note">{diagram.note}</p>
    </section>
  );
}
