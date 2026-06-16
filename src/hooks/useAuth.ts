"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthContext } from "@/context/AuthContext";

export const useAuth = (requireAuth = true) => {
  const { user, loading, setUser, logout, isAuthenticated } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (!loading && requireAuth && !isAuthenticated) {
      router.push("/login");
    }
  }, [loading, isAuthenticated, requireAuth, router]);

  return { user, loading, setUser, logout, isAuthenticated };
};
