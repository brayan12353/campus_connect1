import { AlertCircle, LoaderCircle } from "lucide-react";

export function Loading({ label = "Loading..." }) {
  return (
    <div className="loading-state">
      <LoaderCircle className="spin" size={22} />
      <span>{label}</span>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="error-state">
      <AlertCircle size={22} />
      <div>
        <strong>Unable to load</strong>
        <p>{message}</p>
      </div>
      {onRetry && <button className="btn btn-secondary" onClick={onRetry}>Retry</button>}
    </div>
  );
}

export function EmptyState({ title, text, action }) {
  return (
    <div className="empty-state">
      <div className="empty-mark">C</div>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}

export function StatusBadge({ status }) {
  const normalized = String(status || "UNKNOWN").toLowerCase();
  return <span className={`status-badge status-${normalized}`}>{status}</span>;
}

export function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.pages <= 1) return null;
  return (
    <div className="pagination">
      <button
        className="btn btn-secondary"
        disabled={pagination.page <= 1}
        onClick={() => onPageChange(pagination.page - 1)}
      >
        Previous
      </button>
      <span>Page {pagination.page} of {pagination.pages}</span>
      <button
        className="btn btn-secondary"
        disabled={pagination.page >= pagination.pages}
        onClick={() => onPageChange(pagination.page + 1)}
      >
        Next
      </button>
    </div>
  );
}
