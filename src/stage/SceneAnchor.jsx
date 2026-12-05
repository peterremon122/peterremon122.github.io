import { useEffect, useRef, useState } from 'react';
import { useStage } from './StageProvider';
import SceneFallback from './SceneFallback';

/**
 * A layout-only placeholder. The shared canvas draws `scene` into this box
 * (and, via `bleed`, a little beyond it) — there is no canvas element here,
 * so nothing has a visible rectangular boundary.
 *
 * bleed = [top, right, bottom, left] as fractions of the anchor's own size.
 * Children with data-scene-label="name" are pinned to 3D objects by the engine.
 */
export default function SceneAnchor({
  scene, className = '', state, bleed = [0.1, 0.1, 0.1, 0.1], options, children, style,
}) {
  const stage = useStage();
  const ref = useRef(null);
  const handle = useRef(null);
  const [status, setStatus] = useState('loading');
  const bleedKey = bleed.join(',');
  const optionsKey = JSON.stringify(options || {});

  useEffect(() => {
    handle.current = stage.register(ref.current, scene, { bleed, options, state, onStatus: setStatus });
    return () => { handle.current?.unregister(); handle.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, bleedKey, optionsKey]);

  useEffect(() => { handle.current?.setState(state || {}); }, [state]);

  return (
    <div
      ref={ref}
      className={`scene-anchor scene-anchor--${scene} ${className}`.trim()}
      data-status={status}
      style={style}
      aria-hidden="true"
    >
      <SceneFallback scene={scene} />
      {children}
    </div>
  );
}
