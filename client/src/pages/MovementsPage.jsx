import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import Spinner from '../components/Spinner';
import ErrorBox from '../components/ErrorBox';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import { formatDateTime } from '../utils/format';

export default function MovementsPage() {
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ data: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    api('/movements', { params: { type, page, limit: 15 } })
      .then((res) => !cancelled && setResult(res))
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [type, page, reloadKey]);

  const changeType = (value) => {
    setType(value);
    setPage(1);
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Stock log</h1>
          <p className="page-sub">Every unit added or taken out, with who did it.</p>
        </div>
      </header>

      <div className="segmented segmented-inline" role="radiogroup" aria-label="Show">
        {[
          ['', 'All'],
          ['IN', 'Added'],
          ['OUT', 'Taken out']
        ].map(([value, label]) => (
          <label key={label} className={type === value ? 'active' : ''}>
            <input type="radio" name="movementType" checked={type === value} onChange={() => changeType(value)} />
            {label}
          </label>
        ))}
      </div>

      <ErrorBox message={error} onRetry={() => setReloadKey((k) => k + 1)} />

      {loading && !result.data.length ? (
        <Spinner label="Loading the stock log" />
      ) : !error && result.data.length === 0 ? (
        <EmptyState title="No stock movements yet">Receiving a batch or taking stock out will show up here.</EmptyState>
      ) : result.data.length ? (
        <section className={`panel table-panel ${loading ? 'is-refreshing' : ''}`}>
          <table className="log-table">
            <thead>
              <tr>
                <th scope="col">When</th>
                <th scope="col">Item</th>
                <th scope="col" className="num">Change</th>
                <th scope="col" className="num">Left after</th>
                <th scope="col">Reason</th>
                <th scope="col">By</th>
              </tr>
            </thead>
            <tbody>
              {result.data.map((m) => (
                <tr key={m._id}>
                  <td data-label="When">{formatDateTime(m.createdAt)}</td>
                  <td data-label="Item">
                    {m.batch ? (
                      <>
                        <Link to={`/inventory/${m.batch._id}`} className="item-name">
                          {m.batch.name}
                        </Link>
                        <span className="muted">{m.batch.batchCode}</span>
                      </>
                    ) : (
                      <span className="muted">Deleted batch</span>
                    )}
                  </td>
                  <td data-label="Change" className={`num qty-${m.type.toLowerCase()}`}>
                    {m.type === 'IN' ? '+' : '−'}
                    {m.quantity}
                  </td>
                  <td data-label="Left after" className="num">
                    {m.balanceAfter}
                  </td>
                  <td data-label="Reason">{m.reason}</td>
                  <td data-label="By">{m.performedBy?.name || 'Former team member'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {result.pagination ? <Pagination {...result.pagination} noun="entries" onChange={setPage} /> : null}
        </section>
      ) : null}
    </div>
  );
}
