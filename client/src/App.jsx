import { useState, useEffect, useCallback, useMemo } from 'react';
import SummaryCards from './components/SummaryCards';
import AnalyticsCharts from './components/AnalyticCharts';
import BatchForm from './components/BatchForm';
import BatchTable from './components/BatchTable';
import MovementLog from './components/MovementLog';
import MovementModal from './components/MovementModal';
import BatchDetailModal from './components/BatchDetailModal';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function formatRoleLabel(role) {
  if (role === 'store_manager') return 'Store Manager';
  if (role === 'inventory_clerk') return 'Inventory Clerk';
  return role || 'Staff';
}

function BrandLogo() {
  return (
    <div className="brand-logo-box" aria-hidden="true">
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 11h14l-1.3 8.2a2 2 0 0 1-2 1.8H8.3a2 2 0 0 1-2-1.8L5 11Z" />
        <path d="M9 11V7a3 3 0 0 1 6 0v4" />
        <line x1="10" y1="15" x2="10" y2="17" />
        <line x1="14" y1="15" x2="14" y2="17" />
      </svg>
    </div>
  );
}

function ArasakaTreeLogo() {
  return (
    <div
      style={{
        marginTop: '22px',
        paddingTop: '18px',
        borderTop: '1px solid #d9f99d',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '8px'
      }}
    >
      <div
        style={{
          width: '68px',
          height: '68px',
          borderRadius: '50%',
          background: 'linear-gradient(145deg, #064e3b, #047857)',
          border: '3px solid #a3e635',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 20px rgba(6, 78, 59, 0.18)'
        }}
        aria-hidden="true"
      >
        <svg width="42" height="42" viewBox="0 0 64 64" fill="none">
          <circle cx="32" cy="32" r="27" stroke="#d9f99d" strokeWidth="2.2" />
          <path d="M32 10 C37 16, 37 22, 32 27 C27 22, 27 16, 32 10 Z" fill="#bef264" />
          <path d="M16 21 C23 20, 28 24, 29 30 C23 30, 18 27, 16 21 Z" fill="#bef264" />
          <path d="M48 21 C41 20, 36 24, 35 30 C41 30, 46 27, 48 21 Z" fill="#bef264" />
          <path
            d="M32 27 L32 49 M32 35 L23 44 M32 35 L41 44 M21 50 L43 50"
            stroke="#ffffff"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <span
        style={{
          fontSize: '0.74rem',
          fontWeight: 800,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: '#1e463a'
        }}
      >
        StockShelf Fresh Grocer
      </span>
    </div>
  );
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('stockshelf_token') || '');
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('stockshelf_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [loginForm, setLoginForm] = useState({ username: 'admin', password: 'admin123' });
  const [loginLoading, setLoginLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [activeTab, setActiveTab] = useState('inventory');
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [detailBatch, setDetailBatch] = useState(null);

  const [batches, setBatches] = useState([]);
  const [summary, setSummary] = useState(null);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [expiryFilter, setExpiryFilter] = useState('all');
  const [lowStockOnly, setLowStockOnly] = useState(false);

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const authHeaders = useMemo(
    () => ({
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }),
    [token]
  );

  const handleLogout = useCallback(() => {
    localStorage.removeItem('stockshelf_token');
    localStorage.removeItem('stockshelf_user');
    setToken('');
    setUser(null);
    setShowPassword(false);
    setBatches([]);
    setMovements([]);
    setSummary(null);
    setSelectedBatch(null);
    setDetailBatch(null);
  }, []);

  const fetchInventory = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (categoryFilter) params.set('category', categoryFilter);
      if (expiryFilter !== 'all') params.set('expiryStatus', expiryFilter);
      if (lowStockOnly) params.set('lowStock', 'true');

      const query = params.toString() ? `?${params.toString()}` : '';

      const [batchRes, movRes] = await Promise.all([
        fetch(`${API_BASE}/batches${query}`, { headers: authHeaders }),
        fetch(`${API_BASE}/movements?limit=30`, { headers: authHeaders })
      ]);

      if (batchRes.status === 401 || movRes.status === 401) {
        handleLogout();
        setError('Session expired. Please sign in again.');
        return;
      }

      const batchData = await batchRes.json();
      const movData = await movRes.json();

      if (!batchRes.ok || !batchData.success) {
        throw new Error(batchData.message || 'Failed to load batches');
      }

      setBatches(batchData.batches || batchData.data || []);
      setSummary(batchData.summary || null);
      setMovements(movData.movements || movData.data || []);
    } catch (err) {
      setError(err.message || 'Unable to connect to server');
    } finally {
      setLoading(false);
    }
  }, [token, search, categoryFilter, expiryFilter, lowStockOnly, authHeaders, handleLogout]);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    setError('');
    setNotice('');

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm)
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Login failed');
      }

      localStorage.setItem('stockshelf_token', data.token);
      localStorage.setItem('stockshelf_user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      setShowPassword(false);
      setLoginForm((prev) => ({ ...prev, password: '' }));
      setActiveTab('inventory');
    } catch (err) {
      setError(err.message || 'Unable to sign in');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleCreateBatch = async (payload) => {
    setSubmitting(true);
    setError('');
    setNotice('');

    try {
      const res = await fetch(`${API_BASE}/batches`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to create batch');
      }

      setNotice(`Added batch ${payload.sku} (${payload.batchCode}) with ${payload.quantity} units.`);
      setActiveTab('inventory');
      await fetchInventory();
      return true;
    } catch (err) {
      setError(err.message || 'Error creating batch');
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleMovement = async (batchId, type, quantityDelta, reason) => {
    setBusyId(batchId);
    setError('');
    setNotice('');

    try {
      const res = await fetch(`${API_BASE}/batches/${batchId}/movement`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({ type, quantityDelta, reason })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to record stock movement');
      }

      setNotice(`Recorded ${type} (${quantityDelta} unit${quantityDelta === 1 ? '' : 's'}) movement.`);
      await fetchInventory();
      return true;
    } catch (err) {
      setError(err.message || 'Error recording movement');
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteBatch = async (batchId) => {
    setBusyId(batchId);
    setError('');
    setNotice('');

    try {
      const res = await fetch(`${API_BASE}/batches/${batchId}`, {
        method: 'DELETE',
        headers: authHeaders
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to delete batch');
      }

      setNotice('Batch and linked movement logs deleted.');
      await fetchInventory();
    } catch (err) {
      setError(err.message || 'Error deleting batch');
    } finally {
      setBusyId(null);
    }
  };

  const handleExportReport = () => {
    if (!batches.length) return;
    const headers = [
      'SKU',
      'Name',
      'Category',
      'Batch Code',
      'Quantity',
      'Unit Price',
      'Reorder Level',
      'Expiry Status'
    ];
    const rows = batches.map((b) => [
      b.sku,
      b.name,
      b.category,
      b.batchCode,
      b.quantity,
      b.unitPrice,
      b.reorderLevel,
      b.expiryStatus || ''
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers, ...rows]
        .map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
        .join('\n');

    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', 'stockshelf-inventory-report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const clearFilters = () => {
    setSearch('');
    setCategoryFilter('');
    setExpiryFilter('all');
    setLowStockOnly(false);
  };

  const hasActiveFilters =
    Boolean(search.trim()) || Boolean(categoryFilter) || expiryFilter !== 'all' || lowStockOnly;

  const categories = useMemo(() => {
    const unique = new Set(batches.map((b) => b.category).filter(Boolean));
    return Array.from(unique).sort();
  }, [batches]);

  if (!token) {
    return (
      <div
        style={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #ecfccb 0%, #d9f99d 48%, #bef264 100%)',
          padding: '44px 16px'
        }}
      >
        <div className="app-container" style={{ maxWidth: '500px', paddingTop: 0 }}>
          <div className="hero-header" style={{ marginBottom: '20px', padding: '20px 24px' }}>
            <div className="hero-brand">
              <BrandLogo />
              <div>
                <h1 style={{ fontSize: '1.45rem' }}>StockShelf</h1>
                <p className="hero-subtitle">Grocery Inventory &amp; Shelf-Life Management</p>
              </div>
            </div>
            <span className="live-pill">
              <span className="live-dot" />
              Store Portal
            </span>
          </div>

          <div className="card" style={{ borderColor: '#a3e635' }}>
            {error ? <div className="alert error">{error}</div> : null}

            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
              <button
                type="button"
                className={loginForm.username === 'admin' ? 'btn-primary' : 'secondary'}
                style={{ flex: 1 }}
                onClick={() => setLoginForm({ username: 'admin', password: '' })}
              >
                Store Manager
              </button>
              <button
                type="button"
                className={loginForm.username === 'staff' ? 'btn-primary' : 'secondary'}
                style={{ flex: 1 }}
                onClick={() => setLoginForm({ username: 'staff', password: '' })}
              >
                Inventory Clerk
              </button>
            </div>

            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label htmlFor="username">Username</label>
                <input
                  id="username"
                  type="text"
                  value={loginForm.username}
                  onChange={(e) => setLoginForm((p) => ({ ...p, username: e.target.value }))}
                  placeholder="Enter username"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={loginForm.password}
                    onChange={(e) => setLoginForm((p) => ({ ...p, password: e.target.value }))}
                    placeholder="Enter password"
                    style={{ paddingRight: '64px' }}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    style={{
                      position: 'absolute',
                      right: '8px',
                      background: 'transparent',
                      border: 'none',
                      padding: '4px 8px',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      color: '#059669',
                      cursor: 'pointer'
                    }}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <button type="submit" className="btn-primary" disabled={loginLoading}>
                {loginLoading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <p style={{ marginTop: '16px', marginBottom: 0, fontSize: '0.82rem', color: '#4d7253' }}>
              <strong>Store Manager</strong> has full batch &amp; deletion access;{' '}
              <strong>Inventory Clerk</strong> can receive and adjust stock.
            </p>

            <ArasakaTreeLogo />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="hero-header">
        <div className="hero-brand">
          <BrandLogo />
          <div>
            <h1>StockShelf</h1>
            <p className="hero-subtitle">Grocery Inventory, Shelf-Life Analytics &amp; Audit Trail</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {user ? (
            <span className="live-pill">
              <span className="live-dot" />
              {user.username} · {formatRoleLabel(user.role)}
            </span>
          ) : null}
          <button type="button" className="secondary" onClick={fetchInventory} disabled={loading}>
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
          <button
            type="button"
            className="secondary"
            onClick={handleExportReport}
            disabled={!batches.length}
          >
            Export Report
          </button>
          <button type="button" className="secondary" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </header>

      {error ? <div className="alert error">{error}</div> : null}
      {notice ? <div className="alert success">{notice}</div> : null}

      <SummaryCards
        summary={summary}
        activeFilter={expiryFilter}
        onSelectFilter={(next) => {
          setActiveTab('inventory');
          setExpiryFilter((prev) => (prev === next ? 'all' : next));
        }}
      />

      <AnalyticsCharts batches={batches} summary={summary} />

      <div className="tab-bar">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'inventory' ? 'active' : ''}`}
          onClick={() => setActiveTab('inventory')}
        >
          Inventory Batches <span className="tab-count">{batches.length}</span>
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'add' ? 'active' : ''}`}
          onClick={() => setActiveTab('add')}
        >
          + Add New Batch
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'movements' ? 'active' : ''}`}
          onClick={() => setActiveTab('movements')}
        >
          Movement Audit Log <span className="tab-count">{movements.length}</span>
        </button>
      </div>

      {activeTab === 'add' ? (
        <BatchForm onSubmit={handleCreateBatch} submitting={submitting} />
      ) : null}

      {activeTab === 'inventory' ? (
        <>
          <section className="card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '14px',
                flexWrap: 'wrap'
              }}
            >
              <h2 style={{ margin: 0 }}>Filter &amp; Search Inventory</h2>
              {hasActiveFilters ? (
                <button type="button" className="secondary" onClick={clearFilters}>
                  Clear Filters
                </button>
              ) : null}
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="search">Search SKU / Name / Batch</label>
                <input
                  id="search"
                  type="text"
                  placeholder="e.g. YGT-500G or Dairy..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="categoryFilter">Category</label>
                <select
                  id="categoryFilter"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="expiryFilter">Expiry Status</label>
                <select
                  id="expiryFilter"
                  value={expiryFilter}
                  onChange={(e) => setExpiryFilter(e.target.value)}
                >
                  <option value="all">All Statuses</option>
                  <option value="ok">OK</option>
                  <option value="expiring-soon">Expiring Soon</option>
                  <option value="expired">Expired</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="lowStockToggle">Stock Alert</label>
                <button
                  id="lowStockToggle"
                  type="button"
                  className={lowStockOnly ? 'btn-primary' : 'secondary'}
                  onClick={() => setLowStockOnly((prev) => !prev)}
                >
                  {lowStockOnly ? 'Showing Low Stock Only' : 'Filter Low Stock'}
                </button>
              </div>
            </div>
          </section>

          <BatchTable
            batches={batches}
            user={user}
            onInspectBatch={(batch) => setDetailBatch(batch)}
            onOpenMovement={(batch) => setSelectedBatch(batch)}
            onQuickMovement={handleMovement}
            onDelete={handleDeleteBatch}
            busyId={busyId}
          />
        </>
      ) : null}

      {activeTab === 'movements' ? <MovementLog movements={movements} /> : null}

      <MovementModal
        batch={selectedBatch}
        onClose={() => setSelectedBatch(null)}
        onSubmit={handleMovement}
        submitting={Boolean(selectedBatch && busyId === (selectedBatch._id || selectedBatch.id))}
      />

      <BatchDetailModal
        batch={detailBatch}
        movements={movements}
        onClose={() => setDetailBatch(null)}
        onOpenMovement={(batch) => setSelectedBatch(batch)}
      />
    </div>
  );
}
