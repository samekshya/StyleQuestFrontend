"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { User } from "@/types";
import { getCurrentUser, logout as logoutHelper, getToken } from "@/lib/auth";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  setUser: (user: User | null) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  setUser: () => {},
  logout: () => {},
  isAuthenticated: false,
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = getToken();
      if (token) {
        try {
          const currentUser = await getCurrentUser();
          setUser(currentUser);
        } catch {
          logoutHelper();
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const logout = () => {
    logoutHelper();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, setUser, logout, isAuthenticated: !!user }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => useContext(AuthContext);
