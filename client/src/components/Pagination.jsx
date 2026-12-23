export default function Pagination({ page, pages, total, onChange, noun = 'items' }) {
  if (!total) return null;
  return (
    <nav className="pagination" aria-label="Pages">
      <span>
        {total} {noun}
      </span>
      <div className="pagination-controls">
        <button type="button" className="btn btn-quiet" disabled={page <= 1} onClick={() => onChange(page - 1)}>
          Previous
        </button>
        <span>
          Page {page} of {pages}
        </span>
        <button type="button" className="btn btn-quiet" disabled={page >= pages} onClick={() => onChange(page + 1)}>
          Next
        </button>
      </div>
    </nav>
  );
}
