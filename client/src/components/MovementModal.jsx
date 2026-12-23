import { useState } from 'react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import Modal from './Modal';
import Field from './Field';

export default function MovementModal({ batch, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({ type: 'OUT', quantity: 1, reason: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const update = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const quantity = Number(form.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      setError('Enter a whole number of 1 or more');
      return;
    }
    if (form.type === 'OUT' && quantity > batch.quantity) {
      setError(`Only ${batch.quantity} units are on the shelf`);
      return;
    }

    setSaving(true);
    setError('');
    try {
      const { data } = await api(`/batches/${batch._id}/movement`, {
        method: 'PATCH',
        body: { type: form.type, quantity, reason: form.reason.trim() }
      });
      toast.success(
        `${form.type === 'IN' ? 'Added' : 'Removed'} ${quantity} × ${batch.name}. ${data.batch.quantity} left.`
      );
      onSaved(data.batch);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="Record stock movement" onClose={onClose}>
      <p className="modal-text">
        {batch.name} ({batch.batchCode}). On the shelf now: <strong>{batch.quantity}</strong>
      </p>
      <form onSubmit={handleSubmit} className="stack" noValidate>
        <div className="segmented" role="radiogroup" aria-label="Movement type">
          {[
            ['OUT', 'Take out'],
            ['IN', 'Add stock']
          ].map(([value, label]) => (
            <label key={value} className={form.type === value ? 'active' : ''}>
              <input type="radio" name="type" value={value} checked={form.type === value} onChange={update} />
              {label}
            </label>
          ))}
        </div>
        <Field
          label="Quantity"
          name="quantity"
          type="number"
          min="1"
          value={form.quantity}
          onChange={update}
          error={error}
          autoFocus
        />
        <Field
          label="Reason (optional)"
          name="reason"
          value={form.reason}
          onChange={update}
          placeholder={form.type === 'IN' ? 'Supplier delivery' : 'Counter sales, damaged, returned'}
          maxLength={200}
        />
        <div className="modal-actions">
          <button type="button" className="btn btn-quiet" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : form.type === 'IN' ? 'Add stock' : 'Take out stock'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
