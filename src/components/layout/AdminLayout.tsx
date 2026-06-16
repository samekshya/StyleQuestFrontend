import React from "react";
import { AdminSidebar } from "./AdminSidebar";

export const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen bg-[#FAFBFC]">
      <AdminSidebar />
      <main className="ml-[220px] min-h-screen">
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
};
