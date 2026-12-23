import { useState, useEffect } from 'react';

export default function MovementModal({ batch, onClose, onSubmit, submitting = false }) {
  const [type, setType] = useState('OUT');
  const [quantityDelta, setQuantityDelta] = useState(1);
  const [reason, setReason] = useState('');
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (batch) {
      setType('OUT');
      setQuantityDelta(1);
      setReason('');
      setLocalError('');
    }
  }, [batch]);

  if (!batch) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');

    const qty = Number(quantityDelta);
    if (!Number.isFinite(qty) || qty <= 0) {
      setLocalError('Quantity must be greater than 0.');
      return;
    }

    if (type === 'OUT' && qty > Number(batch.quantity)) {
      setLocalError(`Cannot remove ${qty} units; only ${batch.quantity} available.`);
      return;
    }

    const cleanReason =
      reason.trim() || (type === 'IN' ? 'Stock replenishment' : 'Stock dispatch / adjustment');

    const ok = await onSubmit(batch._id || batch.id, type, qty, cleanReason);
    if (ok !== false) {
      onClose();
    }
  };

  return (
    <div
      className="modal-backdrop"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        zIndex: 50
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{ width: '100%', maxWidth: '460px', marginBottom: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <h2 style={{ margin: 0 }}>Record Stock Movement</h2>
          <button type="button" className="secondary" onClick={onClose}>
            ✕
          </button>
        </div>

        <p style={{ margin: '0 0 14px', fontSize: '0.88rem', color: '#475569' }}>
          <strong>{batch.sku}</strong> · {batch.name} (Batch <strong>{batch.batchCode}</strong>) — Available:{' '}
          <strong>{batch.quantity}</strong> units
        </p>

        {localError ? <div className="alert error">{localError}</div> : null}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="form-group">
            <label htmlFor="movementType">Movement Type</label>
            <select id="movementType" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="OUT">OUT (Deduct Stock)</option>
              <option value="IN">IN (Add Stock)</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="quantityDelta">Quantity</label>
            <input
              id="quantityDelta"
              type="number"
              min="1"
              max={type === 'OUT' ? batch.quantity : undefined}
              value={quantityDelta}
              onChange={(e) => setQuantityDelta(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reason">Reason / Reference</label>
            <input
              id="reason"
              type="text"
              placeholder={type === 'IN' ? 'e.g. Supplier delivery #104' : 'e.g. Store sales / damaged'}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '4px' }}>
            <button type="button" className="secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Movement'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
