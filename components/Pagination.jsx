export default function Pagination({ page, pageCount, total, onChange }) {
  if (total === 0) return null;
  return (
    <div className="flex items-center justify-between gap-3 px-1 py-3 text-sm text-muted">
      <span>{total} {total === 1 ? 'row' : 'rows'}</span>
      <div className="flex items-center gap-2">
        <button className="btn btn-secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>‹ Prev</button>
        <span>Page {page} of {pageCount}</span>
        <button className="btn btn-secondary" disabled={page >= pageCount} onClick={() => onChange(page + 1)}>Next ›</button>
      </div>
    </div>
  );
}
