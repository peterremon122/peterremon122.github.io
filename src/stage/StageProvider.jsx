import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from 'react';

const StageContext = createContext(null);
export const useStage = () => useContext(StageContext);

/**
 * Owns the single shared canvas. The engine (and three.js with it) is imported
 * lazily the first time a SceneAnchor mounts, so it never weighs on the first paint.
 */
export default function StageProvider({ children }) {
  const canvasRef = useRef(null);
  const enginePromise = useRef(null);

  const ensureEngine = useCallback(() => {
    if (enginePromise.current) return enginePromise.current;
    enginePromise.current = (async () => {
      try {
        const mod = await import('./engine.js');
        if (!mod.webglSupported()) throw new Error('WebGL unavailable');
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
        const engine = mod.createEngine(canvasRef.current, {
          reducedMotion: reduced.matches,
          onContextLost: () => { document.documentElement.dataset.webgl = 'off'; },
          onContextRestored: () => { document.documentElement.dataset.webgl = 'on'; },
        });
        document.documentElement.dataset.webgl = 'on';
        return engine;
      } catch (error) {
        console.warn('3D stage unavailable; showing static illustrations.', error);
        document.documentElement.dataset.webgl = 'off';
        return null;
      }
    })();
    return enginePromise.current;
  }, []);

  useEffect(() => () => {
    enginePromise.current?.then((engine) => engine?.dispose());
    enginePromise.current = null;
  }, []);

  const register = useCallback((el, key, config) => {
    let inner = null; let dead = false; let latest = config.state || {};
    ensureEngine().then((engine) => {
      if (dead) return;
      if (!engine) { config.onStatus?.('fallback'); return; }
      inner = engine.register(el, key, { ...config, state: latest });
    });
    return {
      setState(next) { latest = next; inner?.setState(next); },
      unregister() { dead = true; inner?.unregister(); inner = null; },
    };
  }, [ensureEngine]);

  const value = useMemo(() => ({ register }), [register]);

  return (
    <StageContext.Provider value={value}>
      <canvas ref={canvasRef} className="stage-canvas" aria-hidden="true" />
      {children}
    </StageContext.Provider>
  );
}
