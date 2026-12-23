export default function EmptyState({ title, children, action }) {
  return (
    <div className="empty-state">
      <svg width="56" height="40" viewBox="0 0 56 40" fill="none" aria-hidden="true">
        <path d="M2 30h52M2 38h52" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <rect x="8" y="14" width="10" height="16" rx="2" stroke="currentColor" strokeWidth="2" />
        <rect x="22" y="8" width="10" height="22" rx="2" stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" />
      </svg>
      <h3>{title}</h3>
      {children ? <p>{children}</p> : null}
      {action}
    </div>
  );
}
