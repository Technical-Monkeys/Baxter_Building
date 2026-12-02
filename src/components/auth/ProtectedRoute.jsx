import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ allowedRole, children }) {
  const { user } = useAuth();

  // Gate 1: Not logged in at all -> bounce to /login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Gate 2: Logged in, but wrong role (e.g. Iron Man tries typing /admin in the URL bar!)
  if (allowedRole && user.role !== allowedRole) {
    const safeHome = user.role === 'ADMIN' ? '/admin' : '/hero';
    return <Navigate to={safeHome} replace />;
  }

  // Cleared! Render the protected portal inside
  return children;
}