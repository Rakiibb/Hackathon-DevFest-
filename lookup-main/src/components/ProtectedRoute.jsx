import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

// Wraps pages that require login or admin role
export default function ProtectedRoute({ children, adminOnly = false }) {
  const { currentUser, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Not logged in at all
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  // Logged in but not admin, trying to access admin page
  if (adminOnly && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
}
