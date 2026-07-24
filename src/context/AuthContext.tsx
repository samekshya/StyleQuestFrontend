"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { User } from "@/types";
import { getCurrentUser, logout as logoutHelper } from "@/lib/auth";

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
      // SECURITY: HttpOnly cookie auth - the token is not readable from JS, so
      // session state is established by asking the backend. The cookie rides
      // along automatically via withCredentials.
      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
      } catch {
        setUser(null);
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const logout = () => {
    // SECURITY: server clears the HttpOnly session cookie.
    void logoutHelper();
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
