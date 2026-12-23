import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Spinner from '../components/Spinner';
import ErrorBox from '../components/ErrorBox';
import ShelfLifeBar from '../components/ShelfLifeBar';
import StatusBadge, { LowStockBadge } from '../components/StatusBadge';
import MovementModal from '../components/MovementModal';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatDate, formatDateTime, formatMoney, roleLabel } from '../utils/format';

export default function BatchDetailPage() {
  const { id } = useParams();
  const { isManager } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [moving, setMoving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const res = await api(`/batches/${id}`);
      setData(res.data);
    } catch (err) {
      setError(err.message);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async () => {
    setDeleteBusy(true);
    try {
      await api(`/batches/${id}`, { method: 'DELETE' });
      toast.success(`Deleted ${data.batch.name} (${data.batch.batchCode})`);
      navigate('/inventory', { replace: true });
    } catch (err) {
      toast.error(err.message);
      setDeleteBusy(false);
    }
  };

  if (error) {
    return (
      <div className="page">
        <Link to="/inventory" className="back-link">
          Inventory
        </Link>
        <ErrorBox message={error} onRetry={load} />
      </div>
    );
  }
  if (!data) return <Spinner label="Loading batch" />;

  const { batch, movements } = data;

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <Link to="/inventory" className="back-link">
            Inventory
          </Link>
          <h1>{batch.name}</h1>
          <p className="page-sub">
            {batch.sku} in {batch.category}, batch {batch.batchCode}
            {batch.supplier ? ` from ${batch.supplier}` : ''}
          </p>
        </div>
        <div className="head-actions">
          <button type="button" className="btn btn-primary" onClick={() => setMoving(true)}>
            Record movement
          </button>
          <Link to={`/inventory/${id}/edit`} className="btn btn-quiet">
            Edit
          </Link>
          {isManager ? (
            <button type="button" className="btn btn-quiet btn-danger-text" onClick={() => setConfirming(true)}>
              Delete
            </button>
          ) : null}
        </div>
      </header>

      <section className="panel batch-facts">
        <div className="fact fact-wide">
          <span className="fact-label">Shelf life</span>
          <div className="fact-shelf">
            <StatusBadge status={batch.expiryStatus} />
            <span>Best before {formatDate(batch.expiryDate)}</span>
          </div>
          <ShelfLifeBar days={batch.daysUntilExpiry} status={batch.expiryStatus} />
        </div>
        <div className="fact">
          <span className="fact-label">On the shelf</span>
          <span className="fact-value">
            {batch.quantity} {batch.isLowStock ? <LowStockBadge /> : null}
          </span>
          <span className="muted">Reorder at {batch.reorderLevel}</span>
        </div>
        <div className="fact">
          <span className="fact-label">Stock value</span>
          <span className="fact-value">{formatMoney(batch.quantity * batch.unitPrice)}</span>
          <span className="muted">{formatMoney(batch.unitPrice)} each</span>
        </div>
        <div className="fact">
          <span className="fact-label">Received</span>
          <span className="fact-value fact-small">{formatDate(batch.createdAt)}</span>
          <span className="muted">by {batch.createdBy?.name || 'a former team member'}</span>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Stock history</h2>
        </div>
        {movements.length === 0 ? (
          <p className="muted">No stock has moved in or out of this batch yet.</p>
        ) : (
          <ol className="timeline">
            {movements.map((m) => (
              <li key={m._id} className={`timeline-${m.type.toLowerCase()}`}>
                <span className="timeline-qty">
                  {m.type === 'IN' ? '+' : '−'}
                  {m.quantity}
                </span>
                <div>
                  <strong>{m.reason}</strong>
                  <span className="muted">
                    {formatDateTime(m.createdAt)} by {m.performedBy?.name || 'a former team member'}
                    {m.performedBy ? ` (${roleLabel(m.performedBy.role)})` : ''}
                  </span>
                </div>
                <span className="timeline-balance">{m.balanceAfter} left</span>
              </li>
            ))}
          </ol>
        )}
      </section>

      {moving ? <MovementModal batch={batch} onClose={() => setMoving(false)} onSaved={load} /> : null}
      {confirming ? (
        <ConfirmDialog
          title="Delete this batch?"
          message={`${batch.name} (${batch.batchCode}) and its stock history will be removed for good.`}
          confirmLabel="Delete batch"
          busy={deleteBusy}
          onConfirm={handleDelete}
          onCancel={() => setConfirming(false)}
        />
      ) : null}
    </div>
  );
}
