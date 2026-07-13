import React from "react";
import { AdminSidebar } from "./AdminSidebar";

export const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen bg-ivory">
      <AdminSidebar />
      <main className="ml-[240px] min-h-screen">
        <div className="p-10">{children}</div>
      </main>
    </div>
  );
};
