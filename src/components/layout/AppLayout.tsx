import React from "react";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

export const AppLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen bg-[#FAFBFC]">
      <Sidebar />
      <TopBar />
      <main className="ml-[220px] pt-16 min-h-screen">
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
};
