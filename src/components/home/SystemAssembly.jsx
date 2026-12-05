import { useRef } from 'react';
import { MOTION, gsap, scrollScene, useGSAP } from '../../motion/motion';

const CRYSTAL_EDGES = [
  [0.5, 0.1, 0.7, 0.31],
  [0.7, 0.31, 0.61, 0.66],
  [0.61, 0.66, 0.5, 0.9],
  [0.5, 0.9, 0.39, 0.66],
  [0.39, 0.66, 0.3, 0.31],
  [0.3, 0.31, 0.5, 0.1],
  [0.5, 0.1, 0.5, 0.9],
  [0.3, 0.31, 0.7, 0.31],
  [0.39, 0.66, 0.61, 0.66],
];

function createParticles(count) {
  let seed = 1647;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  return Array.from({ length: count }, (_, index) => {
    const edge = CRYSTAL_EDGES[index % CRYSTAL_EDGES.length];
    const point = random();
    const angle = random() * Math.PI * 2;
    const distance = 0.34 + random() * 0.58;

    return {
      x: 0.5 + Math.cos(angle) * distance * 0.72,
      y: 0.5 + Math.sin(angle) * distance * 0.72,
      targetX: edge[0] + (edge[2] - edge[0]) * point,
      targetY: edge[1] + (edge[3] - edge[1]) * point,
      phase: random() * Math.PI * 2,
      size: random() > 0.94 ? 2 : 1,
    };
  });
}

export default function SystemAssembly() {
  const root = useRef(null);
  const canvas = useRef(null);
  const camera = useRef(null);

  useGSAP(() => {
    const rootElement = root.current;
    const canvasElement = canvas.current;
    const context = canvasElement.getContext('2d');
    if (!context) throw new Error('Unable to initialize the hero particle canvas.');

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobile = window.matchMedia('(max-width: 600px)').matches;
    const layers = gsap.utils.toArray('[data-depth-layer]', rootElement);
    const bridges = gsap.utils.toArray('.system-assembly__bridge', rootElement);
    const labels = gsap.utils.toArray('[data-layer-label]', rootElement);
    const state = { assembly: prefersReducedMotion ? 1 : 0, signal: 0 };
    const depths = mobile ? [72, 0, -72] : [104, 0, -104];
    let width = 0;
    let height = 0;
    let particles = [];
    let previousRender = 0;

    const draw = (force = false) => {
      const now = performance.now();
      if ((!force && now - previousRender < 1000 / 30) || !width || !height) return;
      previousRender = now;

      context.clearRect(0, 0, width, height);
      const centerX = width * 0.5;
      const centerY = height * 0.5;
      const glow = context.createRadialGradient(centerX, centerY, 2, centerX, centerY, width * 0.42);
      glow.addColorStop(0, 'rgba(86, 207, 240, 0.12)');
      glow.addColorStop(0.55, 'rgba(34, 109, 132, 0.045)');
      glow.addColorStop(1, 'rgba(7, 14, 19, 0)');
      context.fillStyle = glow;
      context.fillRect(0, 0, width, height);

      context.beginPath();
      CRYSTAL_EDGES.forEach(([x1, y1, x2, y2]) => {
        context.moveTo(x1 * width, y1 * height);
        context.lineTo(x2 * width, y2 * height);
      });
      context.strokeStyle = `rgba(106, 220, 247, ${0.08 + state.assembly * 0.22})`;
      context.lineWidth = 0.8;
      context.stroke();

      particles.forEach((particle, index) => {
        const drift = state.assembly > 0.99
          ? Math.sin(state.signal * Math.PI * 2 + particle.phase) * 1.4
          : 0;
        const x = (particle.x + (particle.targetX - particle.x) * state.assembly) * width + drift;
        const y = (particle.y + (particle.targetY - particle.y) * state.assembly) * height + drift * 0.45;
        const opacity = 0.18 + state.assembly * (index % 7 === 0 ? 0.72 : 0.48);
        context.globalAlpha = opacity;
        context.fillStyle = index % 9 === 0 ? '#e5fbff' : '#72d9f2';
        context.beginPath();
        context.arc(x, y, particle.size, 0, Math.PI * 2);
        context.fill();
      });

      const signalPosition = (state.signal % 1) * CRYSTAL_EDGES.length;
      const signalEdge = CRYSTAL_EDGES[Math.floor(signalPosition)];
      const signalProgress = signalPosition % 1;
      const signalX = signalEdge[0] + (signalEdge[2] - signalEdge[0]) * signalProgress;
      const signalY = signalEdge[1] + (signalEdge[3] - signalEdge[1]) * signalProgress;
      context.globalAlpha = state.assembly;
      context.fillStyle = '#d9faff';
      context.shadowBlur = 12;
      context.shadowColor = '#54cce9';
      context.beginPath();
      context.arc(signalX * width, signalY * height, 2.2, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
      context.globalAlpha = 1;
    };

    const resize = () => {
      const bounds = canvasElement.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      if (!width || !height) return;

      const pixelRatio = Math.min(window.devicePixelRatio || 1, mobile ? 1 : 1.5);
      canvasElement.width = Math.round(width * pixelRatio);
      canvasElement.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      particles = createParticles(mobile ? 38 : 84);
      draw(true);
    };

    resize();
    window.addEventListener('resize', resize);

    if (prefersReducedMotion) {
      gsap.set(layers, { autoAlpha: 1 });
      gsap.set(bridges, { autoAlpha: 0.85, scaleY: 1 });
      draw(true);
      return () => window.removeEventListener('resize', resize);
    }

    gsap.set(layers, { autoAlpha: 0 });
    gsap.set(bridges, { autoAlpha: 0, scaleY: 0, transformOrigin: 'top center' });

    const opening = gsap.timeline();
    opening.to(state, {
      assembly: 1,
      duration: 1.7,
      ease: 'power3.out',
      onUpdate: draw,
    }, 0);
    layers.forEach((layer, index) => {
      opening.fromTo(layer, {
        autoAlpha: 0,
        '--layer-depth': `${depths[index] - 150}px`,
      }, {
        autoAlpha: 1,
        '--layer-depth': `${depths[index]}px`,
        duration: 1.25,
        ease: MOTION.ease.editorial,
      }, 0.32 + index * 0.16);
    });

    layers.forEach((layer, index) => {
      gsap.to(layer, {
        '--layer-depth': `${depths[index] + (index === 1 ? 3 : -4)}px`,
        duration: 5.2 + index * 1.15,
        delay: 1.8 + index * 0.28,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    });

    gsap.to(state, {
      signal: 1,
      duration: 10,
      delay: 1.7,
      repeat: -1,
      ease: 'none',
      onUpdate: draw,
    });

    const scrollRelation = gsap.timeline({
      scrollTrigger: scrollScene(rootElement, {
        start: 'top 72%',
        end: 'bottom 28%',
        scrub: 0.5,
        once: false,
      }),
    });
    scrollRelation.to(bridges, { autoAlpha: 1, scaleY: 1, stagger: 0.24, ease: 'none' }, 0)
      .to(labels, { color: '#e5faff', stagger: 0.24, ease: 'none' }, 0);

    const supportsPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const rotateY = gsap.quickTo(camera.current, 'rotationY', {
      duration: 1.1,
      ease: MOTION.ease.editorial,
    });
    const rotateX = gsap.quickTo(camera.current, 'rotationX', {
      duration: 1.1,
      ease: MOTION.ease.editorial,
    });
    const handlePointerMove = (event) => {
      const bounds = rootElement.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      rotateY(x * 4);
      rotateX(y * -3);
    };
    const handlePointerLeave = () => {
      rotateY(0);
      rotateX(0);
    };

    if (supportsPointer) {
      rootElement.addEventListener('pointermove', handlePointerMove);
      rootElement.addEventListener('pointerleave', handlePointerLeave);
    }

    return () => {
      window.removeEventListener('resize', resize);
      if (supportsPointer) {
        rootElement.removeEventListener('pointermove', handlePointerMove);
        rootElement.removeEventListener('pointerleave', handlePointerLeave);
      }
    };
  }, { scope: root });

  return (
    <figure className="system-assembly" ref={root} aria-labelledby="system-assembly-title">
      <div className="system-assembly__frame">
        <div className="system-assembly__header">
          <span id="system-assembly-title">Signal / 001</span>
          <span className="system-assembly__index">PRODUCT SYSTEM <span aria-hidden="true">/</span> 03 LAYERS</span>
        </div>

        <div className="system-assembly__stage" aria-hidden="true">
          <canvas className="system-assembly__particles" ref={canvas} />
          <div className="system-assembly__camera" ref={camera}>
            <div className="system-assembly__object">
              <div className="system-assembly__plane system-assembly__plane--interface" data-depth-layer>
                <div className="system-assembly__interface-window">
                  <span />
                  <span />
                  <span />
                </div>
                <div className="system-assembly__interface-lines"><i /><i /><i /></div>
                <span className="system-assembly__interface-signal" />
              </div>
              <div className="system-assembly__plane system-assembly__plane--logic" data-depth-layer>
                <span className="system-assembly__logic-wire" />
                <i className="system-assembly__logic-node system-assembly__logic-node--first" />
                <i className="system-assembly__logic-node system-assembly__logic-node--core" />
                <i className="system-assembly__logic-node system-assembly__logic-node--last" />
              </div>
              <div className="system-assembly__plane system-assembly__plane--data" data-depth-layer>
                <div className="system-assembly__data-stack"><i /><i /><i /></div>
                <div className="system-assembly__data-lines"><i /><i /><i /><i /></div>
              </div>
            </div>
          </div>
          <span className="system-assembly__bridge system-assembly__bridge--first" />
          <span className="system-assembly__bridge system-assembly__bridge--second" />
          <span className="system-assembly__reticle system-assembly__reticle--top" />
          <span className="system-assembly__reticle system-assembly__reticle--bottom" />
          <span className="system-assembly__coordinate">SIGNAL / ACTIVE</span>
        </div>

        <div className="system-assembly__legend" aria-label="Digital product layers">
          <div data-layer-label><span>01</span><strong>Interface</strong></div>
          <span className="system-assembly__legend-arrow" aria-hidden="true">→</span>
          <div data-layer-label><span>02</span><strong>Application logic</strong></div>
          <span className="system-assembly__legend-arrow" aria-hidden="true">→</span>
          <div data-layer-label><span>03</span><strong>Data</strong></div>
        </div>
        <div className="system-assembly__footer">
          <span>ONE CONNECTED PRODUCT</span>
          <span className="system-assembly__footer-mark" aria-hidden="true" />
          <span>INTERFACE / LOGIC / DATA</span>
        </div>
      </div>
      <figcaption className="visually-hidden">
        An abstract crystalline signal links three product layers: interface, application logic and data.
      </figcaption>
    </figure>
  );
}
