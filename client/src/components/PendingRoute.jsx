import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Spinner from './Spinner';

// The waiting page is only for logged-in accounts that a manager has not approved yet.
export default function PendingRoute() {
  const { user, checking } = useAuth();
  if (checking) return <Spinner label="Restoring your session" />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'pending') return <Navigate to="/" replace />;
  return <Outlet />;
}
