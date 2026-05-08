import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';

/**
 * ProtectedRoute — redirects to /login if not authenticated.
 * Pass `roles` to restrict to specific roles.
 */
export function ProtectedRoute({ roles }) {
  const { user, token } = useAuthStore();

  if (!token || !user) return <Navigate to="/login" replace />;

  if (roles && !roles.includes(user.role)) {
    // Redirect to correct dashboard if wrong role
    const dashboards = { student: '/student', teacher: '/teacher', admin: '/admin' };
    return <Navigate to={dashboards[user.role] ?? '/login'} replace />;
  }

  return <Outlet />;
}

/**
 * PublicRoute — redirects authenticated users to their dashboard.
 */
export function PublicRoute() {
  const { user, token } = useAuthStore();

  if (token && user) {
    const dashboards = { student: '/student', teacher: '/teacher', admin: '/admin' };
    return <Navigate to={dashboards[user.role] ?? '/'} replace />;
  }

  return <Outlet />;
}
