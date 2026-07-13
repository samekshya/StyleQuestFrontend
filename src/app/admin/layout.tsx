"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthContext } from "@/context/AuthContext";
import { AdminLayout } from "@/components/layout/AdminLayout";

export default function AdminGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuthContext();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && pathname !== "/admin/login") {
      if (!user) router.push("/admin/login");
      else if (user.role !== "admin") router.push("/dashboard");
    }
  }, [loading, user, pathname, router]);

  if (loading && pathname !== "/admin/login") {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center">
        <div className="w-4 h-4 border-[1.5px] border-emerald border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return <AdminLayout>{children}</AdminLayout>;
}
