"use client";

import React, { useState } from "react";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

export const AppLayout = ({ children }: { children: React.ReactNode }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-ivory">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      <TopBar onToggleSidebar={() => setIsSidebarOpen((open) => !open)} />
      <main className="ml-0 lg:ml-[240px] pt-16 min-h-screen">
        <div className="p-10">{children}</div>
      </main>
    </div>
  );
};
