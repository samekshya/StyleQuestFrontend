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
  ScrollText,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { cn, getInitials } from "@/lib/utils";
import { useAuthContext } from "@/context/AuthContext";

const adminNavItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Wardrobe", href: "/admin/wardrobe", icon: Shirt },
  { label: "Outfits", href: "/admin/outfits", icon: Package },
  { label: "AI Settings", href: "/admin/ai-settings", icon: Sparkles },
  { label: "Content", href: "/admin/content", icon: FileText },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { label: "Feedback", href: "/admin/feedback", icon: MessageSquare },
  { label: "Logs", href: "/admin/logs", icon: ScrollText },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export const AdminSidebar = () => {
  const pathname = usePathname();
  const { user, logout } = useAuthContext();

  return (
    <aside className="fixed left-0 top-0 h-screen w-[240px] bg-[#0D0D0B] flex flex-col z-30">
      <div className="px-6 pt-7 pb-0">
        <div className="flex items-center gap-2.5 mb-1">
          <ShieldCheck className="h-3.5 w-3.5 text-ruby flex-shrink-0" />
          <span className="text-[11px] font-sans font-medium text-white/50 uppercase tracking-[0.12em]">
            StyleQuest
          </span>
        </div>
        <p className="text-[10px] font-sans text-ruby/60 uppercase tracking-widest ml-6">
          Admin
        </p>
      </div>

      <nav className="flex-1 px-3 mt-8 space-y-px overflow-y-auto scrollbar-hide">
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
                "relative flex items-center gap-3 px-3 py-2.5 text-[13px] font-sans font-light transition-colors duration-150 group",
                isActive ? "text-ruby" : "text-stone hover:text-white/60"
              )}
            >
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-ruby rounded-r-full" />
              )}
              <Icon
                className={cn(
                  "h-4 w-4 flex-shrink-0 transition-colors duration-150",
                  isActive
                    ? "text-ruby"
                    : "text-stone group-hover:text-white/60"
                )}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="px-6 pb-6">
        <div
          className="pt-4"
          style={{ borderTop: "0.5px solid rgba(229,227,220,0.15)" }}
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-ruby flex items-center justify-center text-white text-[11px] font-sans font-medium flex-shrink-0">
              {user ? getInitials(user.name) : "A"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[12px] font-sans font-light text-white/60 truncate">
                {user?.name || "Admin"}
              </p>
              <p className="text-[10px] font-sans text-ruby/50">Administrator</p>
            </div>
            <button
              onClick={logout}
              className="text-stone hover:text-white/60 transition-colors p-1"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
