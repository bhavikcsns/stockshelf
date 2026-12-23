export default function AnalyticChart({ batches = [], summary }) {
  const total = summary?.totalBatches || batches.length || 0;
  const expired = summary?.expiredCount ?? batches.filter((b) => b.expiryStatus === 'expired').length;
  const expiring =
    summary?.expiringSoonCount ?? batches.filter((b) => b.expiryStatus === 'expiring-soon').length;
  const healthy = Math.max(0, total - expired - expiring);

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const safeTotal = total || 1;
  const healthyLen = (healthy / safeTotal) * circumference;
  const expiringLen = (expiring / safeTotal) * circumference;
  const expiredLen = (expired / safeTotal) * circumference;

  const categoryTotals = batches.reduce((acc, batch) => {
    const cat = batch.category || 'Uncategorized';
    const val = Number(batch.quantity || 0) * Number(batch.unitPrice || 0);
    acc[cat] = (acc[cat] || 0) + val;
    return acc;
  }, {});

  const categoryEntries = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const maxCategoryValue = categoryEntries.length > 0 ? categoryEntries[0][1] || 1 : 1;

  return (
    <div className="charts-grid">
      <div className="chart-card">
        <div className="chart-header">
          <h3>Shelf-Life Health Breakdown</h3>
          <span className="badge ok">Live Analytics</span>
        </div>

        <div className="donut-wrap">
          <svg width="140" height="140" viewBox="0 0 140 140">
            <circle cx="70" cy="70" r={radius} fill="none" stroke="#e6f4ec" strokeWidth="16" />
            {total > 0 ? (
              <>
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="16"
                  strokeDasharray={`${healthyLen} ${circumference}`}
                  transform="rotate(-90 70 70)"
                />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="16"
                  strokeDasharray={`${expiringLen} ${circumference}`}
                  strokeDashoffset={-healthyLen}
                  transform="rotate(-90 70 70)"
                />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="16"
                  strokeDasharray={`${expiredLen} ${circumference}`}
                  strokeDashoffset={-(healthyLen + expiringLen)}
                  transform="rotate(-90 70 70)"
                />
              </>
            ) : null}
            <text x="70" y="66" textAnchor="middle" fontSize="20" fontWeight="800" fill="#06281e">
              {total}
            </text>
            <text x="70" y="84" textAnchor="middle" fontSize="11" fontWeight="600" fill="#52796f">
              BATCHES
            </text>
          </svg>

          <div className="legend-list">
            <div className="legend-item">
              <span>
                <span className="legend-dot" style={{ background: '#10b981' }} />
                Fresh / OK
              </span>
              <strong>{healthy}</strong>
            </div>
            <div className="legend-item">
              <span>
                <span className="legend-dot" style={{ background: '#f59e0b' }} />
                Expiring Soon (&le;7d)
              </span>
              <strong>{expiring}</strong>
            </div>
            <div className="legend-item">
              <span>
                <span className="legend-dot" style={{ background: '#ef4444' }} />
                Expired
              </span>
              <strong>{expired}</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="chart-card">
        <div className="chart-header">
          <h3>Stock Valuation by Category</h3>
          <span style={{ fontSize: '0.8rem', color: '#52796f' }}>Top Categories (₹)</span>
        </div>

        {categoryEntries.length === 0 ? (
          <p style={{ color: '#52796f', fontSize: '0.9rem', margin: '24px 0' }}>
            Add batches to visualize category stock valuation.
          </p>
        ) : (
          <div className="bar-list">
            {categoryEntries.map(([category, value]) => {
              const pct = Math.max(8, Math.round((value / maxCategoryValue) * 100));
              return (
                <div key={category} className="bar-row">
                  <div className="bar-meta">
                    <span>{category}</span>
                    <span>₹{value.toFixed(2)}</span>
                  </div>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
