import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Spinner from './Spinner';

// Login and signup pages: send already logged-in users to the dashboard.
export default function GuestRoute() {
  const { user, checking } = useAuth();
  if (checking) return <Spinner label="Restoring your session" />;
  return user ? <Navigate to="/" replace /> : <Outlet />;
}
