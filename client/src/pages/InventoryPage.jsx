import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Spinner from '../components/Spinner';
import ErrorBox from '../components/ErrorBox';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import ShelfLifeBar from '../components/ShelfLifeBar';
import { LowStockBadge } from '../components/StatusBadge';
import MovementModal from '../components/MovementModal';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatMoney } from '../utils/format';

const SORTS = [
  ['expiryDate', 'Expiring first'],
  ['-createdAt', 'Newest first'],
  ['name', 'Name A to Z'],
  ['quantity', 'Lowest stock first']
];

export default function InventoryPage() {
  const { isManager } = useAuth();
  const toast = useToast();
  // Filters live in the URL, so they survive a refresh and can be shared as a link.
  const [params, setParams] = useSearchParams();
  const filters = {
    search: params.get('search') || '',
    category: params.get('category') || '',
    expiryStatus: params.get('expiryStatus') || 'all',
    lowStock: params.get('lowStock') || '',
    sort: params.get('sort') || 'expiryDate',
    page: Number(params.get('page')) || 1
  };

  const [searchText, setSearchText] = useState(filters.search);
  const [result, setResult] = useState({ data: [], pagination: null });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [moving, setMoving] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value && value !== 'all') next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next);
  };

  const queryKey = params.toString();

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const query = Object.fromEntries(new URLSearchParams(queryKey));
      const res = await api('/batches', { params: { limit: 10, ...query } });
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [queryKey]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    api('/batches/categories')
      .then((res) => setCategories(res.data))
      .catch(() => setCategories([]));
  }, []);

  // Wait until typing pauses before searching.
  useEffect(() => {
    if (searchText === filters.search) return undefined;
    const timer = setTimeout(() => setFilter('search', searchText.trim()), 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  const confirmDelete = async () => {
    setDeleteBusy(true);
    try {
      await api(`/batches/${deleting._id}`, { method: 'DELETE' });
      toast.success(`Deleted ${deleting.name} (${deleting.batchCode})`);
      setDeleting(null);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleteBusy(false);
    }
  };

  const hasFilters = filters.search || filters.category || filters.expiryStatus !== 'all' || filters.lowStock;
  const batches = result.data;

  return (
    <div className="page">
      <header className="page-head">
        <h1>Inventory</h1>
        <Link to="/inventory/new" className="btn btn-primary">
          Receive new batch
        </Link>
      </header>

      <section className="filters" aria-label="Filter inventory">
        <div className="field filter-search">
          <label htmlFor="search">Search</label>
          <input
            id="search"
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Name, SKU, batch code or supplier"
          />
        </div>
        <div className="field">
          <label htmlFor="category">Category</label>
          <select id="category" value={filters.category} onChange={(e) => setFilter('category', e.target.value)}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="expiryStatus">Shelf life</label>
          <select id="expiryStatus" value={filters.expiryStatus} onChange={(e) => setFilter('expiryStatus', e.target.value)}>
            <option value="all">Any</option>
            <option value="ok">Fresh (over 7 days)</option>
            <option value="expiring-soon">Expiring in 7 days</option>
            <option value="expired">Expired</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="sort">Sort</label>
          <select id="sort" value={filters.sort} onChange={(e) => setFilter('sort', e.target.value)}>
            {SORTS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <label className="check">
          <input type="checkbox" checked={filters.lowStock === 'true'} onChange={(e) => setFilter('lowStock', e.target.checked ? 'true' : '')} />
          Low stock only
        </label>
        {hasFilters ? (
          <button
            type="button"
            className="btn btn-quiet btn-small"
            onClick={() => {
              setSearchText('');
              setParams({});
            }}
          >
            Clear filters
          </button>
        ) : null}
      </section>

      <ErrorBox message={error} onRetry={load} />

      {loading && !batches.length ? (
        <Spinner label="Loading inventory" />
      ) : !error && batches.length === 0 ? (
        hasFilters ? (
          <EmptyState title="No batches match these filters">Try a different search or clear the filters.</EmptyState>
        ) : (
          <EmptyState
            title="The shelves are empty"
            action={
              <Link to="/inventory/new" className="btn btn-primary">
                Receive your first batch
              </Link>
            }
          >
            Add a batch when a delivery arrives and StockShelf will track its expiry.
          </EmptyState>
        )
      ) : batches.length ? (
        <section className={`panel table-panel ${loading ? 'is-refreshing' : ''}`}>
          <table className="batch-table">
            <thead>
              <tr>
                <th scope="col">Item</th>
                <th scope="col">Batch</th>
                <th scope="col" className="num">On shelf</th>
                <th scope="col" className="num">Value</th>
                <th scope="col">Shelf life</th>
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {batches.map((b) => (
                <tr key={b._id}>
                  <td data-label="Item">
                    <Link to={`/inventory/${b._id}`} className="item-name">
                      {b.name}
                    </Link>
                    <span className="muted">
                      {b.sku}, {b.category}
                    </span>
                  </td>
                  <td data-label="Batch">
                    {b.batchCode}
                    {b.supplier ? <span className="muted">{b.supplier}</span> : null}
                  </td>
                  <td data-label="On shelf" className="num">
                    <strong>{b.quantity}</strong>
                    {b.isLowStock ? <LowStockBadge /> : null}
                  </td>
                  <td data-label="Value" className="num">
                    {formatMoney(b.quantity * b.unitPrice)}
                    <span className="muted">{formatMoney(b.unitPrice)} each</span>
                  </td>
                  <td data-label="Shelf life">
                    <ShelfLifeBar days={b.daysUntilExpiry} status={b.expiryStatus} />
                  </td>
                  <td className="row-actions">
                    <button type="button" className="btn btn-quiet btn-small" onClick={() => setMoving(b)}>
                      Stock
                    </button>
                    <Link to={`/inventory/${b._id}/edit`} className="btn btn-quiet btn-small">
                      Edit
                    </Link>
                    {isManager ? (
                      <button type="button" className="btn btn-quiet btn-small btn-danger-text" onClick={() => setDeleting(b)}>
                        Delete
                      </button>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {result.pagination ? (
            <Pagination {...result.pagination} noun="batches" onChange={(p) => setFilter('page', String(p))} />
          ) : null}
        </section>
      ) : null}

      {moving ? <MovementModal batch={moving} onClose={() => setMoving(null)} onSaved={load} /> : null}
      {deleting ? (
        <ConfirmDialog
          title="Delete this batch?"
          message={`${deleting.name} (${deleting.batchCode}) and its stock history will be removed for good.`}
          confirmLabel="Delete batch"
          busy={deleteBusy}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      ) : null}
    </div>
  );
}
