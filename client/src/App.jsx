import { Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import GuestRoute from './components/GuestRoute';
import PendingRoute from './components/PendingRoute';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import InventoryPage from './pages/InventoryPage';
import BatchCreatePage from './pages/BatchCreatePage';
import BatchDetailPage from './pages/BatchDetailPage';
import BatchEditPage from './pages/BatchEditPage';
import MovementsPage from './pages/MovementsPage';
import UsersPage from './pages/UsersPage';
import NotFoundPage from './pages/NotFoundPage';
import PendingPage from './pages/PendingPage';

export default function App() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<PendingRoute />}>
        <Route path="/pending" element={<PendingPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="inventory" element={<InventoryPage />} />
          <Route path="inventory/new" element={<BatchCreatePage />} />
          <Route path="inventory/:id" element={<BatchDetailPage />} />
          <Route path="inventory/:id/edit" element={<BatchEditPage />} />
          <Route path="movements" element={<MovementsPage />} />
          <Route element={<ProtectedRoute role="manager" />}>
            <Route path="users" element={<UsersPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
