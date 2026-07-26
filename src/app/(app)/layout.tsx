"use client";

import { useAuth } from "@/hooks/useAuth";
import { AppLayout } from "@/components/layout/AppLayout";

export default function AppGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { loading } = useAuth(true);

  if (loading) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center">
        <div className="w-4 h-4 border-[1.5px] border-emerald border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return <AppLayout>{children}</AppLayout>;
}

// Sprint check: sprint-1 item 8

// Sprint check: sprint-2 item 8

// Sprint check: sprint-3 item 8

// Sprint check: sprint-4 item 8

// Sprint check: sprint-5 item 8

// Sprint check: sprint-6 item 8

// Sprint check: sprint-7 item 8

// Sprint check: sprint-8 item 8

// Sprint check: sprint-9 item 8
