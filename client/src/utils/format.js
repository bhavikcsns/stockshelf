const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });

export const formatMoney = (value) => inr.format(Number(value) || 0);

export const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

export const formatDateTime = (value) =>
  value
    ? new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
    : '';

// For <input type="date">, which needs yyyy-mm-dd.
export const toDateInput = (value) => (value ? new Date(value).toISOString().slice(0, 10) : '');

export function describeExpiry(days, status) {
  if (days === null || days === undefined) return '';
  if (status === 'expired' && days >= 0) return 'Expired today';
  if (days < 0) return `Expired ${Math.abs(days)} day${days === -1 ? '' : 's'} ago`;
  if (days === 0) return 'Expires today';
  if (days === 1) return 'Expires tomorrow';
  return `${days} days left`;
}

const ROLE_LABELS = { manager: 'Store manager', clerk: 'Clerk', pending: 'Waiting for approval' };
export const roleLabel = (role) => ROLE_LABELS[role] || 'Clerk';
