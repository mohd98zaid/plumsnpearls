import React, { createContext, useContext, useState, useEffect } from 'react';
import { getAuthToken } from '../api/client';
import { AdminUser, AdminStats, loginAdmin, logoutAdmin, fetchAdminProfile } from '../api/auth';

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: AdminUser | null;
  stats: AdminStats | null;
  login: (u: string, p: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshStats: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  isLoading: true,
  user: null,
  stats: null,
  login: async () => {},
  logout: async () => {},
  refreshStats: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [stats, setStats] = useState<AdminStats | null>(null);

  const checkAuthStatus = async () => {
    try {
      const token = await getAuthToken();
      if (!token) {
        setIsAuthenticated(false);
        setUser(null);
        setIsLoading(false);
        return;
      }

      const profile = await fetchAdminProfile();
      if (profile && profile.authenticated) {
        setIsAuthenticated(true);
        setUser(profile.user);
        setStats(profile.stats);
      } else {
        setIsAuthenticated(false);
        setUser(null);
      }
    } catch {
      // Token expired or invalid
      setIsAuthenticated(false);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const login = async (u: string, p: string) => {
    const res = await loginAdmin(u, p);
    if (res.success) {
      setIsAuthenticated(true);
      setUser(res.user);
      await refreshStats();
    }
  };

  const logout = async () => {
    await logoutAdmin();
    setIsAuthenticated(false);
    setUser(null);
    setStats(null);
  };

  const refreshStats = async () => {
    try {
      const profile = await fetchAdminProfile();
      if (profile?.stats) {
        setStats(profile.stats);
      }
    } catch {
      // ignore
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isLoading,
        user,
        stats,
        login,
        logout,
        refreshStats,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
