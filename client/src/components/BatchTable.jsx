export default function BatchTable({
  batches = [],
  user,
  onInspectBatch,
  onOpenMovement,
  onQuickMovement,
  onDelete,
  busyId = null
}) {
  const canDelete = user?.role === 'store_manager';

  const getExpiryBadgeClass = (status) => {
    if (status === 'expired') return 'badge expired';
    if (status === 'expiring-soon') return 'badge expiring-soon';
    return 'badge ok';
  };

  const formatExpiryLabel = (batch) => {
    if (batch.expiryStatus === 'expired') return 'Expired';
    if (typeof batch.daysUntilExpiry === 'number') {
      return `${batch.daysUntilExpiry}d left`;
    }
    return batch.expiryStatus || 'OK';
  };

  return (
    <section className="card">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '14px',
          flexWrap: 'wrap'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span className="kpi-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <line x1="8" y1="6" x2="21" y2="6" />
              <line x1="8" y1="12" x2="21" y2="12" />
              <line x1="8" y1="18" x2="21" y2="18" />
              <line x1="3" y1="6" x2="3.01" y2="6" />
              <line x1="3" y1="12" x2="3.01" y2="12" />
              <line x1="3" y1="18" x2="3.01" y2="18" />
            </svg>
          </span>
          <h2 style={{ margin: 0 }}>Inventory Batches</h2>
        </div>

        <span style={{ fontSize: '0.84rem', color: '#64748b' }}>
          Showing <strong>{batches.length}</strong> batch{batches.length === 1 ? '' : 'es'} · Click SKU/Name for details
        </span>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>SKU</th>
              <th>Item Name</th>
              <th>Category</th>
              <th>Batch Code</th>
              <th>Qty</th>
              <th>Unit Price</th>
              <th>Line Value</th>
              <th>Reorder</th>
              <th>Expiry</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {batches.length === 0 ? (
              <tr>
                <td colSpan="11" style={{ textAlign: 'center', padding: '28px', color: '#64748b' }}>
                  No matching inventory batches found. Add a batch above or adjust your filters.
                </td>
              </tr>
            ) : (
              batches.map((batch) => {
                const id = batch._id || batch.id;
                const isBusy = busyId === id;
                const qty = Number(batch.quantity || 0);
                const unitPrice = Number(batch.unitPrice || 0);
                const lineValue = qty * unitPrice;
                const isLowStock =
                  typeof batch.isLowStock === 'boolean'
                    ? batch.isLowStock
                    : qty <= Number(batch.reorderLevel);

                return (
                  <tr key={id}>
                    <td>
                      <button
                        type="button"
                        onClick={() => onInspectBatch?.(batch)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          padding: 0,
                          color: '#2563eb',
                          fontWeight: 800,
                          textDecoration: 'underline',
                          cursor: 'pointer'
                        }}
                      >
                        {batch.sku}
                      </button>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => onInspectBatch?.(batch)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          padding: 0,
                          color: 'inherit',
                          fontWeight: 600,
                          textAlign: 'left',
                          cursor: 'pointer'
                        }}
                      >
                        {batch.name}
                      </button>
                    </td>
                    <td>{batch.category}</td>
                    <td>{batch.batchCode}</td>
                    <td>
                      <strong>{qty}</strong>{' '}
                      {isLowStock ? <span className="badge expiring-soon">Low</span> : null}
                    </td>
                    <td>₹{unitPrice.toFixed(2)}</td>
                    <td><strong>₹{lineValue.toFixed(2)}</strong></td>
                    <td>{batch.reorderLevel}</td>
                    <td>
                      {batch.expiryDate
                        ? new Date(batch.expiryDate).toLocaleDateString('en-IN')
                        : '—'}
                    </td>
                    <td>
                      <span className={getExpiryBadgeClass(batch.expiryStatus)}>
                        {formatExpiryLabel(batch)}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn-primary"
                          disabled={isBusy}
                          onClick={() => onOpenMovement?.(batch)}
                        >
                          Movement
                        </button>
                        <button
                          type="button"
                          className="secondary"
                          disabled={isBusy}
                          onClick={() => onQuickMovement?.(id, 'IN', 1, 'Quick +1 stock-in')}
                        >
                          +1
                        </button>
                        <button
                          type="button"
                          className="secondary"
                          disabled={isBusy || qty <= 0}
                          onClick={() => onQuickMovement?.(id, 'OUT', 1, 'Quick -1 stock-out')}
                        >
                          -1
                        </button>
                        {canDelete ? (
                          <button
                            type="button"
                            className="danger"
                            disabled={isBusy}
                            onClick={() => onDelete?.(id)}
                          >
                            Delete
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
