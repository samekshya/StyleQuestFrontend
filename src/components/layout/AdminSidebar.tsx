"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Shirt,
  Package,
  Sparkles,
  FileText,
  BarChart3,
  MessageSquare,
  Settings,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthContext } from "@/context/AuthContext";
import { getInitials } from "@/lib/utils";

const adminNavItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Wardrobe", href: "/admin/wardrobe", icon: Shirt },
  { label: "Outfits", href: "/admin/outfits", icon: Package },
  { label: "AI Settings", href: "/admin/ai-settings", icon: Sparkles, sapphire: true },
  { label: "Content", href: "/admin/content", icon: FileText },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { label: "Feedback", href: "/admin/feedback", icon: MessageSquare },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export const AdminSidebar = () => {
  const pathname = usePathname();
  const { user, logout } = useAuthContext();

  return (
    <aside className="fixed left-0 top-0 h-screen w-[220px] bg-[#111518] flex flex-col z-30">
      <div className="px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-2 mb-0.5">
          <ShieldCheck className="h-4 w-4 text-ruby" />
          <h1 className="text-white font-semibold text-base tracking-wide">
            StyleQuest
          </h1>
        </div>
        <p className="text-white/40 text-xs">Admin Panel</p>
      </div>

      <nav className="flex-1 py-3 px-3 overflow-y-auto scrollbar-hide">
        {adminNavItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href + "/"));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg mb-0.5 text-sm transition-all duration-150",
                isActive
                  ? "bg-ruby text-white font-medium"
                  : item.sapphire
                  ? "text-[#93C5FD] hover:bg-white/5 hover:text-white"
                  : "text-[#9CA3AF] hover:bg-white/5 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {user && (
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-ruby flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
              {getInitials(user.name)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-xs font-medium truncate">
                {user.name}
              </p>
              <p className="text-ruby/70 text-xs">Administrator</p>
            </div>
            <button
              onClick={logout}
              className="text-white/40 hover:text-white transition-colors p-1 rounded"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};
