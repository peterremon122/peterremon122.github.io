import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MOTION, gsap, prefersReducedMotion } from '../../motion/motion';

/**
 * - Marks the document as motion-enabled (so [data-reveal] content is only ever hidden
 *   when we are actually able to reveal it) and reveals elements as they enter view.
 * - Runs a quiet veil transition between routes: the page dims, the route changes,
 *   a hairline of vermilion sweeps across and the new composition resolves.
 */
export default function MotionDirector() {
  const location = useLocation();
  const navigate = useNavigate();
  const veil = useRef(null);
  const busy = useRef(false);
  const timeline = useRef(null);

  // enable reveal system
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    document.documentElement.classList.add('js-motion');
    return () => document.documentElement.classList.remove('js-motion');
  }, []);

  // reveal on scroll — re-armed after every route change
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px' }); // threshold 0: clip-path'd targets report ratio 0
    const raf = requestAnimationFrame(() => {
      document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => io.observe(el));
    });
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [location.pathname]);

  // resolve the veil after the new route has mounted
  useEffect(() => {
    const el = veil.current; if (!el) return;
    if (prefersReducedMotion()) { gsap.set(el, { autoAlpha: 0 }); return; }
    const line = el.querySelector('span');
    gsap.timeline()
      .set(line, { scaleX: 0, transformOrigin: '0 50%' })
      .to(line, { scaleX: 1, duration: 0.35, ease: MOTION.ease.signal })
      .to(el, { autoAlpha: 0, duration: 0.5, ease: MOTION.ease.editorial }, '-=0.05');
  }, [location.pathname]);

  // intercept in-app links to run the veil before routing (preserves the basename logic)
  useEffect(() => {
    function onClick(event) {
      if (
        event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey
        || event.shiftKey || event.altKey || prefersReducedMotion()
      ) return;
      const link = event.target.closest?.('a[href]');
      if (!link || link.target || link.hasAttribute('download')) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;

      const browserPath = window.location.pathname;
      const basename = browserPath.endsWith(location.pathname)
        ? browserPath.slice(0, browserPath.length - location.pathname.length) : '';
      const nextPath = url.pathname.slice(basename.length) || '/';
      if (nextPath === location.pathname || busy.current) return;
      const isBasePathHome = nextPath === '/' && url.pathname.endsWith('/');

      event.preventDefault();
      busy.current = true;
      const el = veil.current;
      timeline.current?.kill();
      timeline.current = gsap.timeline({
        onComplete: () => {
          if (isBasePathHome) {
            window.location.assign(url.href);
            return;
          }
          navigate(`${nextPath}${url.search}${url.hash}`);
          busy.current = false;
        },
      }).set(el, { autoAlpha: 0 }).to(el, { autoAlpha: 1, duration: 0.26, ease: MOTION.ease.signal });
    }
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [location.pathname, navigate]);

  useEffect(() => () => timeline.current?.kill(), []);

  return (
    <div className="route-veil" ref={veil} aria-hidden="true"><span /></div>
  );
}
