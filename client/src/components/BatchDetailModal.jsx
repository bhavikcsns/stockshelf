export default function BatchDetailModal({ batch, movements = [], onClose, onOpenMovement }) {
  if (!batch) return null;

  const id = batch._id || batch.id;
  const qty = Number(batch.quantity || 0);
  const unitPrice = Number(batch.unitPrice || 0);
  const reorder = Number(batch.reorderLevel || 0);
  const lineValue = qty * unitPrice;
  const bufferUnits = qty - reorder;

  const batchMovements = movements.filter((m) => {
    const refId = m.batchId && typeof m.batchId === 'object' ? m.batchId._id || m.batchId.id : m.batchId;
    return String(refId) === String(id);
  });

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.55)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        zIndex: 60
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{ width: '100%', maxWidth: '540px', marginBottom: 0, maxHeight: '88vh', overflowY: 'auto' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '12px',
            marginBottom: '16px'
          }}
        >
          <div>
            <span className="badge ok" style={{ marginBottom: '6px' }}>
              {batch.sku}
            </span>
            <h2 style={{ margin: 0 }}>{batch.name}</h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: '#64748b' }}>
              Category: <strong>{batch.category}</strong> · Batch Code: <strong>{batch.batchCode}</strong>
            </p>
          </div>
          <button type="button" className="secondary" onClick={onClose}>
            ✕
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '12px',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '14px',
            marginBottom: '18px'
          }}
        >
          <div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 700 }}>AVAILABLE QTY</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>{qty} units</div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 700 }}>LINE VALUATION</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>₹{lineValue.toFixed(2)}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 700 }}>REORDER BUFFER</div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: bufferUnits <= 0 ? '#b91c1c' : '#15803d' }}>
              {bufferUnits >= 0 ? `+${bufferUnits} above reorder` : `${Math.abs(bufferUnits)} below reorder`}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 700 }}>EXPIRY DATE</div>
            <div style={{ fontSize: '1rem', fontWeight: 700 }}>
              {batch.expiryDate ? new Date(batch.expiryDate).toLocaleDateString('en-IN') : '—'}
            </div>
          </div>
        </div>

        <h3 style={{ margin: '0 0 10px', fontSize: '0.95rem' }}>
          Batch Movement History ({batchMovements.length})
        </h3>

        {batchMovements.length === 0 ? (
          <p style={{ fontSize: '0.86rem', color: '#64748b', marginBottom: '18px' }}>
            No individual movements recorded for this batch yet.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '18px' }}>
            {batchMovements.map((m) => (
              <div
                key={m._id || m.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  fontSize: '0.86rem'
                }}
              >
                <div>
                  <span className={`badge ${m.type === 'IN' ? 'in' : 'out'}`} style={{ marginRight: '8px' }}>
                    {m.type} {m.type === 'IN' ? `+${m.quantityDelta}` : `-${m.quantityDelta}`}
                  </span>
                  <span>{m.reason || 'Stock adjustment'}</span>
                </div>
                <span style={{ color: '#64748b', fontSize: '0.78rem' }}>
                  {m.createdAt ? new Date(m.createdAt).toLocaleDateString('en-IN') : ''}
                </span>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button type="button" className="secondary" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              const target = batch;
              onClose();
              onOpenMovement?.(target);
            }}
          >
            Record Movement
          </button>
        </div>
      </div>
    </div>
  );
}
