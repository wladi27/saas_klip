"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { clearAuthSession, getProfile, logoutUser, persistAuthSession, readStoredAuthSession } from "@/services/auth";

interface UserProfile {
  id: number;
  name: string;
  email: string;
  role?: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  isAuthenticated: boolean;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    const storedUser = readStoredAuthSession();
    if (storedUser) {
      setUser(storedUser);
    }

    try {
      const response = await getProfile();
      const nextUser = response.data?.user ?? storedUser ?? null;
      setUser(nextUser);
      if (nextUser) {
        persistAuthSession(nextUser, readStoredAuthToken());
      } else {
        clearAuthSession();
      }
    } catch {
      if (storedUser) {
        setUser(storedUser);
      } else {
        setUser(null);
        clearAuthSession();
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    void refreshSession().finally(() => setLoading(false));
  }, [refreshSession]);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      clearAuthSession();
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      refreshSession,
      logout,
    }),
    [user, loading, refreshSession, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
