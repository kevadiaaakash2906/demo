// Highlights the searched text inside a cell (safe: no raw HTML).
export default function Highlight({ text, q }) {
  const value = String(text ?? '');
  if (!q || !value) return value;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = value.split(new RegExp(`(${escaped})`, 'gi'));
  return parts.map((p, i) =>
    p.toLowerCase() === q.toLowerCase() ? (
      <mark key={i} className="rounded bg-[#FEEFC3] px-0.5 text-warn">{p}</mark>
    ) : (
      p
    )
  );
}
