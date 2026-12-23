import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Spinner from '../components/Spinner';
import ErrorBox from '../components/ErrorBox';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatDate } from '../utils/format';

export default function UsersPage() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState(null);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);
  const [rejecting, setRejecting] = useState(null);

  const load = useCallback(async () => {
    setError('');
    try {
      const res = await api('/users');
      setUsers(res.data);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const changeRole = async (target, role) => {
    setSavingId(target._id);
    try {
      const { data } = await api(`/users/${target._id}/role`, { method: 'PATCH', body: { role } });
      setUsers((list) => list.map((u) => (u._id === data._id ? data : u)));
      if (target.role === 'pending') {
        toast.success(`Approved ${data.name}. They can now use StockShelf as a clerk.`);
      } else if (role === 'pending') {
        toast.success(`${data.name} no longer has access until approved again`);
      } else {
        toast.success(`${data.name} is now a ${role === 'manager' ? 'store manager' : 'clerk'}`);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingId(null);
    }
  };

  const confirmReject = async () => {
    setSavingId(rejecting._id);
    try {
      await api(`/users/${rejecting._id}`, { method: 'DELETE' });
      setUsers((list) => list.filter((u) => u._id !== rejecting._id));
      toast.success(`Rejected ${rejecting.name}. Their account was removed.`);
      setRejecting(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingId(null);
    }
  };

  const pending = users ? users.filter((u) => u.role === 'pending') : [];
  const staff = users ? users.filter((u) => u.role !== 'pending') : [];

  return (
    <div className="page page-narrow">
      <header className="page-head">
        <div>
          <h1>Team</h1>
          <p className="page-sub">
            New sign-ups wait here until you approve them. Clerks can receive, edit and move stock; managers can also
            delete batches and manage the team.
          </p>
        </div>
      </header>
      <ErrorBox message={error} onRetry={load} />
      {!users && !error ? <Spinner label="Loading the team" /> : null}

      {pending.length ? (
        <section className="panel">
          <h2 className="team-section-title">Waiting for approval ({pending.length})</h2>
          <ul className="team-list">
            {pending.map((u) => (
              <li key={u._id} className="is-pending">
                <div>
                  <strong>{u.name}</strong>
                  <span className="muted">
                    {u.email}, signed up {formatDate(u.createdAt)}
                  </span>
                </div>
                <div className="team-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-small"
                    disabled={savingId === u._id}
                    onClick={() => changeRole(u, 'clerk')}
                  >
                    Approve as clerk
                  </button>
                  <button
                    type="button"
                    className="btn btn-quiet btn-small"
                    disabled={savingId === u._id}
                    onClick={() => setRejecting(u)}
                  >
                    Reject
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {users ? (
        <ul className="panel team-list">
          {staff.map((u) => (
            <li key={u._id}>
              <div>
                <strong>{u.name}</strong>
                <span className="muted">
                  {u.email}, joined {formatDate(u.createdAt)}
                </span>
              </div>
              {u._id === me._id ? (
                <span className="muted">You, store manager</span>
              ) : (
                <div className="field field-inline">
                  <label htmlFor={`role-${u._id}`} className="sr-only">
                    Role for {u.name}
                  </label>
                  <select
                    id={`role-${u._id}`}
                    value={u.role}
                    disabled={savingId === u._id}
                    onChange={(e) => changeRole(u, e.target.value)}
                  >
                    <option value="clerk">Clerk</option>
                    <option value="manager">Store manager</option>
                    <option value="pending">No access (back to waiting)</option>
                  </select>
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : null}

      {rejecting ? (
        <ConfirmDialog
          title="Reject this sign-up?"
          message={`${rejecting.name} (${rejecting.email}) will be removed and cannot log in. They can sign up again later.`}
          confirmLabel="Reject sign-up"
          busy={savingId === rejecting._id}
          onConfirm={confirmReject}
          onCancel={() => setRejecting(null)}
        />
      ) : null}
    </div>
  );
}
