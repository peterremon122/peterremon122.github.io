/* One motion vocabulary for the whole site.
   - Declarative reveals (CSS, driven by an observer)  → MotionDirector
   - Navigation indicator + route transition (GSAP)     → Navigation / MotionDirector
   - Spatial motion (damped state, signals, assembly)   → stage engine / scenes        */
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

export const MOTION = {
  duration: { quick: 0.22, reveal: 0.9, transition: 0.5 },
  ease: { editorial: 'power3.out', signal: 'power2.inOut' },
};

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export { gsap, useGSAP };
