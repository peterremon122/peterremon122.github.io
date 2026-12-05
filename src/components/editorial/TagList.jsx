export default function TagList({ items }) {
  return (
    <ul className="tag-list" aria-label="Technologies used">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  );
}
