export default function DigitalMatterAccent({ kind, className = '' }) {
  return (
    <div
      className={`digital-accent digital-accent--${kind} ${className}`.trim()}
      aria-hidden="true"
    >
      <span className="digital-accent__rail" />
      <span className="digital-accent__node digital-accent__node--one" />
      <span className="digital-accent__node digital-accent__node--two" />
      <span className="digital-accent__node digital-accent__node--three" />
      <span className="digital-accent__node digital-accent__node--four" />
      <span className="digital-accent__pulse" />
    </div>
  );
}
