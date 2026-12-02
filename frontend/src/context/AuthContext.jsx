import { useEffect, useState } from "react";
import AuthContext from "./auth-context.js";
import { authApi } from "../services/api.js";

// Authentication provider.
export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check whether an administrator already has an active session.
  const checkAuth = async () => {
    try {
      const response = await authApi.getCurrentAdmin();
      setAdmin(response.admin);
    } catch {
      setAdmin(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Restore administrator session when the application loads.
  useEffect(() => {
    const restoreSession = async () => {
      await checkAuth();
    };

    restoreSession();
  }, []);

  // Administrator login.
  const login = async (credentials) => {
    const response = await authApi.login(credentials);
    setAdmin(response.admin);
    return response;
  };

  // Administrator logout.
  const logout = async () => {
    try {
      await authApi.logout();
    } finally {
      setAdmin(null);
    }
  };

  const value = {
    admin,
    isLoading,
    isAuthenticated: Boolean(admin),
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
