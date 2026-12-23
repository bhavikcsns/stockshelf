const ICONS = {
  all: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  ),
  units: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
    </svg>
  ),
  value: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  ),
  'low-stock': (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
      <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
      <polyline points="17 18 23 18 23 12" />
    </svg>
  ),
  'expiring-soon': (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  expired: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  )
};

export default function SummaryCards({ summary, activeFilter = 'all', onSelectFilter }) {
  const stats = summary || {
    totalBatches: 0,
    totalUnits: 0,
    inventoryValue: 0,
    lowStockCount: 0,
    expiringSoonCount: 0,
    expiredCount: 0
  };

  const cards = [
    { key: 'all', label: 'Total Batches', value: stats.totalBatches, tone: '' },
    { key: 'units', label: 'Total Units', value: stats.totalUnits, tone: '' },
    {
      key: 'value',
      label: 'Inventory Value',
      value: `₹${Number(stats.inventoryValue || 0).toFixed(2)}`,
      tone: ''
    },
    {
      key: 'low-stock',
      label: 'Low Stock',
      value: stats.lowStockCount,
      tone: stats.lowStockCount > 0 ? 'warning' : ''
    },
    {
      key: 'expiring-soon',
      label: 'Expiring Soon',
      value: stats.expiringSoonCount,
      tone: stats.expiringSoonCount > 0 ? 'warning' : ''
    },
    {
      key: 'expired',
      label: 'Expired',
      value: stats.expiredCount,
      tone: stats.expiredCount > 0 ? 'danger' : ''
    }
  ];

  return (
    <div className="summary-grid">
      {cards.map((card) => {
        const isFilterable =
          Boolean(onSelectFilter) && ['all', 'expiring-soon', 'expired'].includes(card.key);
        const isSelected = activeFilter === card.key;

        return (
          <div
            key={card.key}
            className={`summary-card ${card.tone} ${isSelected ? 'selected' : ''}`.trim()}
            onClick={isFilterable ? () => onSelectFilter(card.key) : undefined}
            style={isFilterable ? { cursor: 'pointer' } : undefined}
          >
            <div className="kpi-top">
              <span className="summary-label">{card.label}</span>
              <span className="kpi-icon">{ICONS[card.key]}</span>
            </div>
            <span className="summary-value">{card.value}</span>
          </div>
        );
      })}
    </div>
  );
}
