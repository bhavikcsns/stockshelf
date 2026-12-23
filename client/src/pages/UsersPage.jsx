import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Spinner from '../components/Spinner';
import ErrorBox from '../components/ErrorBox';
import { formatDate } from '../utils/format';

export default function UsersPage() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState(null);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);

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
      toast.success(`${data.name} is now a ${role === 'manager' ? 'store manager' : 'clerk'}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="page page-narrow">
      <header className="page-head">
        <div>
          <h1>Team</h1>
          <p className="page-sub">Managers can delete batches and change roles. Clerks can receive, edit and move stock.</p>
        </div>
      </header>
      <ErrorBox message={error} onRetry={load} />
      {!users && !error ? <Spinner label="Loading the team" /> : null}
      {users ? (
        <ul className="panel team-list">
          {users.map((u) => (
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
                  </select>
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
