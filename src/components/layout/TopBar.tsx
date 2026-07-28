"use client";

import React, { useState, useRef, useEffect } from "react";
import { Bell, Search, User, LogOut, Lock, Menu } from "lucide-react";
import { useAuthContext } from "@/context/AuthContext";
import { getInitials } from "@/lib/utils";
import { sanitize } from "@/lib/sanitize";
import { usePathname } from "next/navigation";
import Link from "next/link";

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/wardrobe": "My Wardrobe",
  "/shopping": "Shopping Assistant",
  "/saved-outfits": "Saved Outfits",
  "/community": "Community",
  "/report": "Weekly Report",
  "/ai-stylist": "AI Stylist",
  "/plan-tomorrow": "Plan Tomorrow",
  "/calendar": "Calendar and Events",
  "/packing": "Packing Assistant",
  "/style-dna": "Style DNA",
  "/colour-profile": "Colour Profile",
  "/body-profile": "Body Profile",
  "/profile": "Profile",
  "/subscription": "Subscription",
  "/privacy": "Privacy Settings",
  "/gap-analysis": "Gap Analysis",
  "/feedback": "Today's Feedback",
};

interface TopBarProps {
  onToggleSidebar?: () => void;
}

export const TopBar = ({ onToggleSidebar }: TopBarProps) => {
  const { user, logout } = useAuthContext();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  const pageTitle =
    pageTitles[pathname] ||
    (pathname.startsWith("/outfit/") ? "Outfit Detail" : "StyleQuest");

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header
      className="fixed top-0 left-0 lg:left-[240px] right-0 h-16 bg-ivory flex items-center justify-between px-5 lg:px-10 z-20"
      style={{ borderBottom: "0.5px solid #E5E3DC" }}
    >
      <div className="flex items-center gap-4 min-w-0">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden text-obsidian flex-shrink-0"
          aria-label="Toggle navigation"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="font-serif italic text-[22px] text-obsidian leading-none truncate">
          {pageTitle}
        </h1>
      </div>

      <div className="relative w-[280px] hidden md:block">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone pointer-events-none" />
        <input
          type="text"
          placeholder="Search outfits, items..."
          className="w-full h-9 pl-10 pr-4 bg-white text-[13px] font-sans font-light text-obsidian placeholder:text-stone/50 rounded-lg focus:outline-none focus:shadow-[0_0_0_3px_rgba(13,13,11,0.08)] transition-all duration-150"
          style={{ border: "0.5px solid #E5E3DC" }}
        />
      </div>

      <div className="flex items-center gap-4">
        <button className="text-stone hover:text-obsidian transition-colors">
          <Bell className="h-[18px] w-[18px]" />
        </button>
        <div
          className="w-px h-5 bg-parchment"
          style={{ width: "0.5px" }}
        />
        <div ref={dropdownRef} className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="w-8 h-8 rounded-full bg-emerald flex items-center justify-center text-white text-[11px] font-sans font-medium hover:ring-2 hover:ring-emerald/30 transition-all"
          >
            {getInitials(user?.name, "U")}
          </button>

          {dropdownOpen && (
            <div
              className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl overflow-hidden z-40"
              style={{ border: "0.5px solid #E5E3DC" }}
            >
              <div
                className="px-4 py-3"
                style={{ borderBottom: "0.5px solid #E5E3DC" }}
              >
                {/* SECURITY: XSS sanitization on user-originated content */}
                <p className="text-[13px] font-sans font-medium text-obsidian truncate">
                  {sanitize(user?.name || "")}
                </p>
                <p className="text-[11px] font-sans text-stone truncate">
                  {sanitize(user?.email || "")}
                </p>
              </div>
              <Link
                href="/profile"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 text-[13px] font-sans text-obsidian hover:bg-ivory transition-colors"
              >
                <User className="h-3.5 w-3.5 text-stone" />
                Profile
              </Link>
              <Link
                href="/privacy"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 text-[13px] font-sans text-obsidian hover:bg-ivory transition-colors"
              >
                <Lock className="h-3.5 w-3.5 text-stone" />
                Privacy
              </Link>
              <div style={{ borderTop: "0.5px solid #E5E3DC" }}>
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13px] font-sans text-ruby hover:bg-ruby-light transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
