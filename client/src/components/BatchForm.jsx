import { useState } from 'react';
import Field from './Field';
import { toDateInput } from '../utils/format';

const EMPTY = {
  sku: '',
  name: '',
  category: '',
  batchCode: '',
  supplier: '',
  quantity: '',
  unitPrice: '',
  reorderLevel: '5',
  expiryDate: ''
};

function validate(form, isEdit) {
  const errors = {};
  if (!form.name.trim()) errors.name = 'Enter the item name';
  if (!form.sku.trim()) errors.sku = 'Enter the SKU';
  if (!form.category.trim()) errors.category = 'Enter a category';
  if (!form.batchCode.trim()) errors.batchCode = 'Enter the batch code from the packaging';
  if (!isEdit && (form.quantity === '' || !Number.isInteger(Number(form.quantity)) || Number(form.quantity) < 0))
    errors.quantity = 'Enter a whole number of 0 or more';
  if (form.unitPrice === '' || Number(form.unitPrice) < 0) errors.unitPrice = 'Enter a price of 0 or more';
  if (form.reorderLevel === '' || !Number.isInteger(Number(form.reorderLevel)) || Number(form.reorderLevel) < 0)
    errors.reorderLevel = 'Enter a whole number of 0 or more';
  if (!form.expiryDate) errors.expiryDate = 'Pick the expiry date';
  return errors;
}

// Used for both "Receive new batch" and "Edit batch".
export default function BatchForm({ initial, categories = [], onSubmit, submitLabel, serverErrors = {} }) {
  const isEdit = Boolean(initial);
  const [form, setForm] = useState(() =>
    initial
      ? {
          ...EMPTY,
          ...initial,
          unitPrice: String(initial.unitPrice),
          reorderLevel: String(initial.reorderLevel),
          expiryDate: toDateInput(initial.expiryDate)
        }
      : EMPTY
  );
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const update = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((errs) => ({ ...errs, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate(form, isEdit);
    setErrors(found);
    if (Object.keys(found).length) return;

    const payload = {
      sku: form.sku.trim(),
      name: form.name.trim(),
      category: form.category.trim(),
      batchCode: form.batchCode.trim(),
      supplier: form.supplier.trim(),
      unitPrice: Number(form.unitPrice),
      reorderLevel: Number(form.reorderLevel),
      expiryDate: form.expiryDate
    };
    if (!isEdit) payload.quantity = Number(form.quantity);

    setSaving(true);
    await onSubmit(payload);
    setSaving(false);
  };

  const err = (name) => errors[name] || serverErrors[name];

  return (
    <form className="panel form-grid" onSubmit={handleSubmit} noValidate>
      <fieldset>
        <legend>Item</legend>
        <Field label="Item name" name="name" value={form.name} onChange={update} error={err('name')} placeholder="Toned Milk 1L" />
        <div className="row-2">
          <Field label="SKU" name="sku" value={form.sku} onChange={update} error={err('sku')} placeholder="MLK-1L" />
          <Field
            label="Category"
            name="category"
            value={form.category}
            onChange={update}
            error={err('category')}
            placeholder="Dairy"
            list="category-options"
          />
          <datalist id="category-options">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
      </fieldset>

      <fieldset>
        <legend>Batch</legend>
        <div className="row-2">
          <Field label="Batch code" name="batchCode" value={form.batchCode} onChange={update} error={err('batchCode')} placeholder="NM-2612A" />
          <Field label="Expiry date" name="expiryDate" type="date" value={form.expiryDate} onChange={update} error={err('expiryDate')} />
        </div>
        <Field label="Supplier (optional)" name="supplier" value={form.supplier} onChange={update} placeholder="KMF Nandini Dairy" />
      </fieldset>

      <fieldset>
        <legend>Stock and price</legend>
        <div className="row-3">
          {isEdit ? (
            <div className="field">
              <span className="field-label">On the shelf</span>
              <span className="field-static">{initial.quantity} units</span>
              <span className="field-hint">Change this with a stock movement</span>
            </div>
          ) : (
            <Field label="Quantity received" name="quantity" type="number" min="0" value={form.quantity} onChange={update} error={err('quantity')} />
          )}
          <Field label="Unit price (₹)" name="unitPrice" type="number" min="0" step="0.01" value={form.unitPrice} onChange={update} error={err('unitPrice')} />
          <Field
            label="Reorder at"
            name="reorderLevel"
            type="number"
            min="0"
            value={form.reorderLevel}
            onChange={update}
            error={err('reorderLevel')}
            hint="Flag as low stock at this count"
          />
        </div>
      </fieldset>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
