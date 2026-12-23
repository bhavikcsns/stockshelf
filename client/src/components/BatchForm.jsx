import { useState } from 'react';

const INITIAL_FORM = {
  sku: '',
  name: '',
  category: '',
  batchCode: '',
  quantity: 10,
  unitPrice: 50,
  reorderLevel: 5,
  expiryDate: ''
};

export default function BatchForm({ onSubmit, submitting = false }) {
  const [form, setForm] = useState(INITIAL_FORM);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!onSubmit) return;

    const payload = {
      sku: form.sku.trim().toUpperCase(),
      name: form.name.trim(),
      category: form.category.trim(),
      batchCode: form.batchCode.trim(),
      quantity: Number(form.quantity),
      unitPrice: Number(form.unitPrice),
      reorderLevel: Number(form.reorderLevel),
      expiryDate: form.expiryDate
    };

    const ok = await onSubmit(payload);
    if (ok !== false) {
      setForm(INITIAL_FORM);
    }
  };

  return (
    <section className="card">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '16px',
          flexWrap: 'wrap'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span className="kpi-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </span>
          <h2 style={{ margin: 0 }}>Register New Inventory Batch</h2>
        </div>
        <span className="badge ok">Auto-Logs Initial Stock</span>
      </div>

      <form onSubmit={handleSubmit} className="form-grid">
        <div className="form-group">
          <label htmlFor="sku">SKU</label>
          <input
            id="sku"
            name="sku"
            type="text"
            placeholder="e.g. YGT-500G"
            value={form.sku}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="name">Item Name</label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="e.g. Greek Yogurt 500g"
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="category">Category</label>
          <input
            id="category"
            name="category"
            type="text"
            placeholder="e.g. Dairy"
            value={form.category}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="batchCode">Batch Code</label>
          <input
            id="batchCode"
            name="batchCode"
            type="text"
            placeholder="e.g. B-2026-12A"
            value={form.batchCode}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="quantity">Initial Quantity</label>
          <input
            id="quantity"
            name="quantity"
            type="number"
            min="0"
            value={form.quantity}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="unitPrice">Unit Price (₹)</label>
          <input
            id="unitPrice"
            name="unitPrice"
            type="number"
            min="0"
            step="0.01"
            value={form.unitPrice}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="reorderLevel">Reorder Level</label>
          <input
            id="reorderLevel"
            name="reorderLevel"
            type="number"
            min="0"
            value={form.reorderLevel}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="expiryDate">Expiry Date</label>
          <input
            id="expiryDate"
            name="expiryDate"
            type="date"
            value={form.expiryDate}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Saving Batch...' : 'Add Batch'}
          </button>
        </div>
      </form>
    </section>
  );
}
