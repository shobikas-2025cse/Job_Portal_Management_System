import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ROLE_DEFAULT_DASHBOARD } from '../constants/roles';
import { ROUTES } from '../constants/routes';
import PageLoader from '../components/common/PageLoader';

/**
 * Guards authenticated and role-restricted routes.
 * Relies strictly on verified AuthContext state from GET /api/auth/me or login.
 */
export default function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, isLoading, role } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <PageLoader label="Verifying your session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    const fallbackRoute = ROLE_DEFAULT_DASHBOARD[role] || ROUTES.HOME;
    return <Navigate to={fallbackRoute} replace />;
  }

  return <Outlet />;
}
