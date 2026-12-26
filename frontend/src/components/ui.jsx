export function StatusChip({ active }) {
  return <span className={`chip ${active ? 'ok' : 'md'}`}>{active ? '✔ Active' : '● Inactive'}</span>;
}

export function ErrorBanner({ error, onRetry }) {
  if (!error) return null;
  return (
    <div className="banner" role="alert">
      <span>▲ {error.message}</span>
      {onRetry && <button className="btn" onClick={onRetry}>Retry</button>}
    </div>
  );
}

export function Field({ label, error, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {error && <small className="err">{error}</small>}
    </label>
  );
}

export function Empty({ children }) {
  return <div className="empty">{children}</div>;
}

export function Pagination({ page, totalPages, totalElements, onPage }) {
  if (totalElements === 0) return null;
  return (
    <div className="pager">
      <span className="muted">{totalElements} total · page {page + 1} of {Math.max(totalPages, 1)}</span>
      <button className="btn" disabled={page <= 0} onClick={() => onPage(page - 1)}>Previous</button>
      <button className="btn" disabled={page + 1 >= totalPages} onClick={() => onPage(page + 1)}>Next</button>
    </div>
  );
}
