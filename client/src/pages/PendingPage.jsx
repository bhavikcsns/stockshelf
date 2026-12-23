import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from './AuthLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function PendingPage() {
  const { user, refresh, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(false);

  const checkAgain = async () => {
    setChecking(true);
    try {
      const fresh = await refresh();
      if (fresh.role === 'pending') {
        toast.info('Not approved yet. Ask a store manager to approve you on the Team page.');
      } else {
        toast.success(`You're approved. Welcome, ${fresh.name.split(' ')[0]}`);
        navigate('/', { replace: true });
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setChecking(false);
    }
  };

  return (
    <AuthLayout
      title="Waiting for approval"
      intro={`Your account (${user.email}) is set up. A store manager has to approve it before you can see or change the stock.`}
      footer={
        <>
          Wrong account?{' '}
          <button type="button" className="link-button" onClick={logout}>
            Log out
          </button>
        </>
      }
    >
      <div className="stack">
        <p className="pending-note">
          Tell your store manager you've signed up. They'll find you on the Team page with an
          <strong> Approve</strong> button.
        </p>
        <button type="button" className="btn btn-primary btn-block" onClick={checkAgain} disabled={checking}>
          {checking ? 'Checking…' : 'Check again'}
        </button>
      </div>
    </AuthLayout>
  );
}
