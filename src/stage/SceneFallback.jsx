/* Static line illustrations shown while a scene loads, or permanently when WebGL
   is unavailable. They use the same drafting language as the 3D scenes. */
const ISO = (x, y, z) => [(x - z) * 0.866, (x + z) * 0.5 - y];

function slab(cx, cy, w, d, h = 0.1) {
  const p = [ISO(-w, 0, -d), ISO(w, 0, -d), ISO(w, 0, d), ISO(-w, 0, d)]
    .map(([x, y]) => `${(cx + x * 60).toFixed(1)},${(cy + y * 60).toFixed(1)}`);
  return <polygon points={p.join(' ')} />;
}

function HeroFallback() {
  return (
    <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid meet" focusable="false">
      <g fill="rgba(205,238,246,.35)" stroke="currentColor" strokeWidth="1.1">
        {slab(200, 100, 1.4, 1, 0)}
        {slab(200, 205, 1.4, 1, 0)}
        {slab(200, 310, 1.4, 1, 0)}
      </g>
      <g stroke="#14a3c7" strokeWidth="1.2" fill="none">
        <path d="M200 100V310" /><path d="M150 130V335" /><path d="M255 128V330" />
      </g>
      <rect x="180" y="95" width="16" height="8" fill="#d9472b" />
    </svg>
  );
}

function GenericFallback() {
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="1.1">
        <path d="M40 220 L200 130 L360 220 L200 290 Z" fill="rgba(205,238,246,.35)" />
        <path d="M40 220 V190 L200 100 L360 190 V220" />
        <path d="M200 130 V100" />
      </g>
      <g stroke="#14a3c7" strokeWidth="1.2" fill="none"><path d="M120 175 L200 215 L290 160" /></g>
      <circle cx="200" cy="215" r="5" fill="#d9472b" />
    </svg>
  );
}

export default function SceneFallback({ scene }) {
  return (
    <div className="scene-fallback" aria-hidden="true">
      {scene === 'hero' ? <HeroFallback /> : <GenericFallback />}
    </div>
  );
}
