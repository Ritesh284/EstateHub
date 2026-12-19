import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';
import { getDashboardPathByRole } from '../services/formatters';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading, isAuthenticated, loggingOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ minHeight: '60dvh', display: 'grid', placeItems: 'center' }}>
        <LoadingSpinner label="Verifying your session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    if (loggingOut) {
      return <Navigate to="/" replace />;
    }
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardPathByRole(user.role)} replace />;
  }

  return children;
}
