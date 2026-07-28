"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Shirt,
  Search,
  ShoppingBag,
  Luggage,
  Heart,
  Users,
  BarChart3,
  Sparkles,
  Calendar,
  Dna,
  Palette,
  PersonStanding,
  User,
  CreditCard,
  Lock,
  LogOut,
} from "lucide-react";
import { cn, getInitials } from "@/lib/utils";
import { sanitize } from "@/lib/sanitize";
import { useAuthContext } from "@/context/AuthContext";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Wardrobe", href: "/wardrobe", icon: Shirt },
  { label: "Gap Analysis", href: "/gap-analysis", icon: Search },
  { label: "Shopping Assistant", href: "/shopping", icon: ShoppingBag },
  { label: "Saved Outfits", href: "/saved-outfits", icon: Heart },
  { label: "Community", href: "/community", icon: Users },
  { label: "Report", href: "/report", icon: BarChart3 },
  { label: "AI Stylist", href: "/ai-stylist", icon: Sparkles },
  { label: "Plan Tomorrow", href: "/plan-tomorrow", icon: Calendar },
  { label: "Calendar", href: "/calendar", icon: Calendar },
  { label: "Packing Assistant", href: "/packing", icon: Luggage },
  { label: "Style DNA", href: "/style-dna", icon: Dna },
  { label: "Colour Profile", href: "/colour-profile", icon: Palette },
  { label: "Body Profile", href: "/body-profile", icon: PersonStanding },
  { label: "Profile", href: "/profile", icon: User },
  { label: "Subscription", href: "/subscription", icon: CreditCard },
  { label: "Privacy Settings", href: "/privacy", icon: Lock },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar = ({ isOpen = false, onClose }: SidebarProps) => {
  const pathname = usePathname();
  const { user, logout } = useAuthContext();

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 lg:hidden"
          style={{ backgroundColor: "rgba(13,13,11,0.5)" }}
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={cn(
          "fixed left-0 top-0 h-screen w-[240px] bg-[#0D0D0B] flex flex-col z-40 transition-transform duration-300 ease-in-out lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
      <div className="px-6 pt-7 pb-0">
        <div className="flex items-center gap-2.5">
          <div className="w-2 h-2 rounded-full bg-emerald flex-shrink-0" />
          <span className="text-[11px] font-sans font-medium text-white/50 uppercase tracking-[0.12em]">
            StyleQuest
          </span>
        </div>
      </div>

      <nav className="flex-1 px-3 mt-10 space-y-px overflow-y-auto scrollbar-hide">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href + "/"));

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn(
                "relative flex items-center gap-3 px-3 py-2.5 text-[13px] font-sans font-light transition-colors duration-150 rounded-none group",
                isActive ? "text-emerald" : "text-stone hover:text-white/60"
              )}
            >
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-emerald rounded-r-full" />
              )}
              <Icon
                className={cn(
                  "h-4 w-4 flex-shrink-0 transition-colors duration-150",
                  isActive
                    ? "text-emerald"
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
            <div className="w-8 h-8 rounded-full bg-emerald flex items-center justify-center text-white text-[11px] font-sans font-medium flex-shrink-0">
              {getInitials(user?.name, "U")}
            </div>
            <div className="flex-1 min-w-0">
              {/* SECURITY: XSS sanitization on user-originated content */}
              <p className="text-[12px] font-sans font-light text-white/60 truncate">
                {sanitize(user?.name || "Guest")}
              </p>
            </div>
            <button
              onClick={logout}
              className="text-stone hover:text-white/60 transition-colors p-1 flex-shrink-0"
              title="Sign out"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
      </aside>
    </>
  );
};
