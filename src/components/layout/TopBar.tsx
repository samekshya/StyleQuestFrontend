"use client";

import React, { useState, useRef, useEffect } from "react";
import { Bell, Search, ChevronDown, User, LogOut, Lock } from "lucide-react";
import { useAuthContext } from "@/context/AuthContext";
import { getInitials } from "@/lib/utils";
import Link from "next/link";
import { cn } from "@/lib/utils";

export const TopBar = () => {
  const { user, logout } = useAuthContext();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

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
    <header className="fixed top-0 left-[220px] right-0 h-16 bg-white border-b border-[#E5E7EB] flex items-center justify-between px-6 z-20">
      <div className="relative w-60">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9CA3AF]" />
        <input
          type="text"
          placeholder="Search outfits, items..."
          className="w-full pl-9 pr-4 py-2 text-sm bg-[#F3F4F6] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-emerald focus:bg-white transition-colors"
        />
      </div>

      <div className="flex items-center gap-2">
        <button className="relative p-2 rounded-lg hover:bg-[#F3F4F6] transition-colors">
          <Bell className="h-5 w-5 text-[#6B7280]" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-ruby rounded-full" />
        </button>

        <div ref={dropdownRef} className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-[#F3F4F6] transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-emerald flex items-center justify-center text-white text-xs font-semibold">
              {user ? getInitials(user.name) : "U"}
            </div>
            <span className="text-sm text-[#111518] font-medium hidden sm:block">
              {user?.name?.split(" ")[0]}
            </span>
            <ChevronDown
              className={cn(
                "h-4 w-4 text-[#9CA3AF] transition-transform",
                dropdownOpen && "rotate-180"
              )}
            />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 top-full mt-2 w-52 bg-white border border-[#E5E7EB] rounded-xl shadow-lg z-40 overflow-hidden">
              <div className="p-3 border-b border-[#E5E7EB]">
                <p className="text-sm font-medium text-[#111518]">
                  {user?.name}
                </p>
                <p className="text-xs text-[#9CA3AF] truncate">{user?.email}</p>
              </div>
              <Link
                href="/profile"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-[#111518] hover:bg-[#F3F4F6] transition-colors"
              >
                <User className="h-4 w-4 text-[#6B7280]" />
                Profile
              </Link>
              <Link
                href="/privacy"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-[#111518] hover:bg-[#F3F4F6] transition-colors"
              >
                <Lock className="h-4 w-4 text-[#6B7280]" />
                Privacy
              </Link>
              <div className="border-t border-[#E5E7EB]">
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-ruby hover:bg-ruby-light transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
