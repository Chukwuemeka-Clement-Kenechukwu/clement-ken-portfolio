import { Navigate } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  // Wait until the application finishes checking the session.
  if (isLoading) {
    return <p>Checking authentication...</p>;
  }

  // Redirect unauthenticated visitors.
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  // Allow authenticated administrators to continue.
  return children;
};

export default ProtectedRoute;
