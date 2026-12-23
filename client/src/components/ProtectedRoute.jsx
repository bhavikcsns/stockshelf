import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Spinner from './Spinner';

// Wraps pages that need a logged-in user (and optionally a role).
// The backend enforces the same rules; this only decides what to show.
export default function ProtectedRoute({ role }) {
  const { user, checking } = useAuth();
  const location = useLocation();

  if (checking) return <Spinner label="Restoring your session" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  // Signed up but not approved yet: the only page they can see is the waiting page.
  if (user.role === 'pending') return <Navigate to="/pending" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace state={{ denied: true }} />;
  return <Outlet />;
}
