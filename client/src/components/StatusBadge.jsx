const LABELS = { ok: 'Fresh', 'expiring-soon': 'Expiring soon', expired: 'Expired' };

export default function StatusBadge({ status }) {
  return <span className={`badge badge-${status}`}>{LABELS[status] || status}</span>;
}

export function LowStockBadge() {
  return <span className="badge badge-low">Low stock</span>;
}
