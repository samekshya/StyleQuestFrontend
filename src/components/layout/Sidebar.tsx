"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Shirt,
  Heart,
  BarChart3,
  Sparkles,
  Calendar,
  Dna,
  User,
  Lock,
  LogOut,
} from "lucide-react";
import { cn, getInitials } from "@/lib/utils";
import { useAuthContext } from "@/context/AuthContext";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Wardrobe", href: "/wardrobe", icon: Shirt },
  { label: "Saved Outfits", href: "/saved-outfits", icon: Heart },
  { label: "Report", href: "/report", icon: BarChart3 },
  { label: "AI Stylist", href: "/ai-stylist", icon: Sparkles, sapphire: true },
  { label: "Plan Tomorrow", href: "/plan-tomorrow", icon: Calendar },
  { label: "Style DNA", href: "/style-dna", icon: Dna },
  { label: "Profile", href: "/profile", icon: User },
  { label: "Privacy", href: "/privacy", icon: Lock },
];

export const Sidebar = () => {
  const pathname = usePathname();
  const { user, logout } = useAuthContext();

  return (
    <aside className="fixed left-0 top-0 h-screen w-[220px] bg-[#111518] flex flex-col z-30">
      <div className="px-5 py-5 border-b border-white/10">
        <h1 className="text-white font-semibold text-lg tracking-wide">
          StyleQuest
        </h1>
        <p className="text-white/40 text-xs mt-0.5">Your AI Stylist</p>
      </div>

      <nav className="flex-1 py-3 px-3 overflow-y-auto scrollbar-hide">
        {navItems.map((item) => {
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
                  ? "bg-emerald text-white font-medium"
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
            <div className="w-8 h-8 rounded-full bg-emerald flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
              {getInitials(user.name)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-xs font-medium truncate">
                {user.name}
              </p>
              <p className="text-white/40 text-xs truncate">{user.email}</p>
            </div>
            <button
              onClick={logout}
              className="text-white/40 hover:text-white transition-colors p-1 rounded"
              title="Sign out"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};
