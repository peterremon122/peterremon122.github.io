/**
 * Custom geometric PR monogram for Peter Remon.
 * Shares a structural vertical spine between P and R with precision chamfers
 * and a restrained vermilion registration mark. Uses currentColor so it
 * adapts cleanly to both dark navy and light ivory surfaces.
 */
export default function BrandMark({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 36 36"
      width="38"
      height="38"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {/* Precision corner registration ticks */}
      <path
        d="M2.5 8.5V2.5H8.5M33.5 27.5V33.5H27.5"
        stroke="currentColor"
        strokeOpacity="0.32"
        strokeWidth="1.2"
        strokeLinecap="square"
      />

      {/* P stem & chamfered bowl */}
      <path
        d="M7.5 28V8H15L17.5 10.5V16L15 18.5H7.5"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />

      {/* R shared structural spine & chamfered upper loop */}
      <path
        d="M17.5 28V10.5H25.5L28 13V17.5L25.5 20H17.5"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />

      {/* R diagonal leg */}
      <path
        d="M23.5 20L28.5 28"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="square"
      />

      {/* Hover accent stroke on R leg */}
      <path
        data-brand-accent
        d="M23.5 20L28.5 28"
        stroke="var(--vermilion-bright, #d9472b)"
        strokeWidth="2.1"
        strokeLinecap="square"
      />

      {/* Vermilion architectural registration mark */}
      <rect
        data-brand-dot
        x="29.5"
        y="5"
        width="3.5"
        height="3.5"
        fill="var(--vermilion-bright, #d9472b)"
      />
    </svg>
  );
}
