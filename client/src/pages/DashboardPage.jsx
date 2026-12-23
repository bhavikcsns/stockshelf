import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import ErrorBox from '../components/ErrorBox';
import EmptyState from '../components/EmptyState';
import ShelfLifeBar from '../components/ShelfLifeBar';
import MovementModal from '../components/MovementModal';
import { formatMoney } from '../utils/format';

export default function DashboardPage() {
  const { user } = useAuth();
  const location = useLocation();
  const [stats, setStats] = useState(null);
  const [attention, setAttention] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [moving, setMoving] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, expiredRes, soonRes, lowRes] = await Promise.all([
        api('/batches/stats'),
        api('/batches', { params: { expiryStatus: 'expired', limit: 20 } }),
        api('/batches', { params: { expiryStatus: 'expiring-soon', limit: 20 } }),
        api('/batches', { params: { lowStock: 'true', sort: 'quantity', limit: 6 } })
      ]);
      setStats(statsRes.data);
      setAttention([...expiredRes.data, ...soonRes.data]);
      setLowStock(lowRes.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
  const maxCategory = stats?.byCategory?.[0]?.value || 1;

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="page-date">{today}</p>
          <h1>Good to see you, {user.name.split(' ')[0]}</h1>
        </div>
        <Link to="/inventory/new" className="btn btn-primary">
          Receive new batch
        </Link>
      </header>

      {location.state?.denied ? (
        <ErrorBox message="That page is only for store managers." />
      ) : null}
      <ErrorBox message={error} onRetry={load} />

      {loading && !stats ? (
        <Spinner label="Checking the shelves" />
      ) : stats ? (
        <>
          <dl className="stat-strip">
            <div>
              <dt>Batches on hand</dt>
              <dd>{stats.totalBatches}</dd>
            </div>
            <div>
              <dt>Units</dt>
              <dd>{stats.totalUnits.toLocaleString('en-IN')}</dd>
            </div>
            <div>
              <dt>Stock value</dt>
              <dd>{formatMoney(stats.inventoryValue)}</dd>
            </div>
            <div className={stats.expiredCount ? 'stat-expired' : ''}>
              <dt>Expired</dt>
              <dd>{stats.expiredCount}</dd>
            </div>
            <div className={stats.expiringSoonCount ? 'stat-soon' : ''}>
              <dt>Expiring in 7 days</dt>
              <dd>{stats.expiringSoonCount}</dd>
            </div>
            <div className={stats.lowStockCount ? 'stat-soon' : ''}>
              <dt>Low stock</dt>
              <dd>{stats.lowStockCount}</dd>
            </div>
          </dl>

          <div className="dash-grid">
            <section className="panel attention">
              <div className="panel-head">
                <h2>Pull or discount these first</h2>
                <Link to="/inventory?expiryStatus=expiring-soon">See all</Link>
              </div>
              {attention.length === 0 ? (
                <EmptyState title="Nothing is close to expiry">
                  Every batch has more than a week of shelf life left.
                </EmptyState>
              ) : (
                <ul className="attention-list">
                  {attention.map((b) => (
                    <li key={b._id}>
                      <div className="attention-item">
                        <Link to={`/inventory/${b._id}`} className="attention-name">
                          {b.name}
                        </Link>
                        <span className="muted">
                          {b.quantity} on shelf, batch {b.batchCode}
                        </span>
                      </div>
                      <ShelfLifeBar days={b.daysUntilExpiry} status={b.expiryStatus} />
                      <button
                        type="button"
                        className="btn btn-quiet btn-small"
                        disabled={b.quantity === 0}
                        onClick={() => setMoving(b)}
                      >
                        Take out
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <div className="dash-side">
              <section className="panel">
                <div className="panel-head">
                  <h2>Running low</h2>
                  <Link to="/inventory?lowStock=true">See all</Link>
                </div>
                {lowStock.length === 0 ? (
                  <p className="muted">Every item is above its reorder level.</p>
                ) : (
                  <ul className="low-list">
                    {lowStock.map((b) => (
                      <li key={b._id}>
                        <Link to={`/inventory/${b._id}`}>{b.name}</Link>
                        <span>
                          <strong>{b.quantity}</strong> / reorder at {b.reorderLevel}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="panel">
                <div className="panel-head">
                  <h2>Stock value by category</h2>
                </div>
                {stats.byCategory.length === 0 ? (
                  <p className="muted">Receive a batch to see this.</p>
                ) : (
                  <ul className="bars">
                    {stats.byCategory.map((c) => (
                      <li key={c.category}>
                        <div className="bar-label">
                          <span>{c.category}</span>
                          <span>{formatMoney(c.value)}</span>
                        </div>
                        <div className="bar-track" aria-hidden="true">
                          <div className="bar-fill" style={{ width: `${Math.max(3, (c.value / maxCategory) * 100)}%` }} />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>
        </>
      ) : null}

      {moving ? <MovementModal batch={moving} onClose={() => setMoving(null)} onSaved={load} /> : null}
    </div>
  );
}
