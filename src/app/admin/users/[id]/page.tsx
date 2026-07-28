"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  Shirt,
  Sparkles,
  Mail,
  Phone,
  Briefcase,
  Calendar,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import api from "@/lib/api";
import toast from "react-hot-toast";
import { getInitials } from "@/lib/utils";
import type { AdminUser } from "@/types";

const border = "0.5px solid #E5E3DC";

export default function AdminUserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<AdminUser>(`/admin/users/${id}`)
      .then((r) => setUser(r.data))
      .catch(() => toast.error("Could not load user"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleToggleStatus = async () => {
    if (!user) return;
    const nextStatus = user.status === "active" ? "suspended" : "active";
    try {
      await api.patch(`/admin/users/${id}`, { status: nextStatus });
      setUser((u) => u && { ...u, status: nextStatus });
      toast.success(
        nextStatus === "active" ? "Account re-enabled" : "Account suspended"
      );
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="space-y-5">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-32 bg-parchment/40 rounded-xl animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (!user)
    return (
      <p className="text-[13px] font-sans font-light text-stone">
        User not found.
      </p>
    );

  const isActive = user.status === "active";

  return (
    <div>
      <Link
        href="/admin/users"
        className="flex items-center gap-2 text-[12px] font-sans text-stone hover:text-obsidian transition-colors mb-8"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to users
      </Link>

      <div className="flex gap-6 items-start">
        <div className="flex-1 space-y-5">
          <div className="bg-white rounded-xl p-6" style={{ border }}>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-obsidian flex items-center justify-center flex-shrink-0">
                <span className="font-serif text-[22px] text-ivory">
                  {getInitials(user.name, "?")}
                </span>
              </div>
              <div>
                <h1 className="font-serif italic text-[28px] text-obsidian leading-tight">
                  {user.name}
                </h1>
                <p className="text-[12px] font-sans font-light text-stone mt-0.5">
                  {user.email}
                </p>
              </div>
              <div className="ml-auto flex items-center gap-3">
                <span
                  className={`text-[10px] font-sans font-medium tracking-[0.04em] px-2.5 py-1 rounded-full ${
                    isActive
                      ? "bg-emerald-light text-emerald"
                      : "bg-ruby-light text-ruby"
                  }`}
                >
                  {isActive ? "Active" : "Suspended"}
                </span>
                <button
                  onClick={handleToggleStatus}
                  className="h-9 px-4 bg-white rounded-lg text-[12px] font-sans font-medium text-obsidian hover:bg-parchment/40 transition-colors"
                  style={{ border }}
                >
                  {isActive ? "Suspend" : "Activate"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: Mail, label: "Email", value: user.email },
                {
                  icon: Phone,
                  label: "Phone",
                  value: user.phone || "Not provided",
                },
                {
                  icon: Briefcase,
                  label: "Profession",
                  value: user.occupation || "Not provided",
                },
                {
                  icon: Sparkles,
                  label: "Role",
                  value: user.role === "admin" ? "Admin" : "User",
                },
              ].map((row) => (
                <div key={row.label} className="flex items-center gap-3">
                  <row.icon className="h-4 w-4 text-stone flex-shrink-0" />
                  <div>
                    <p className="text-[10px] font-sans font-normal text-stone tracking-[0.06em]">
                      {row.label}
                    </p>
                    <p className="text-[13px] font-sans text-obsidian">
                      {row.value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-5">
            {[
              {
                label: "Wardrobe items",
                value: user.wardrobeCount || 0,
                icon: Shirt,
                color: "text-emerald",
              },
              {
                label: "Outfits",
                value: user.outfitCount || 0,
                icon: Sparkles,
                color: "text-sapphire",
              },
              {
                label: "Member since",
                value: new Date(user.createdAt).toLocaleDateString(),
                icon: Calendar,
                color: "text-obsidian",
              },
            ].map((c) => (
              <div
                key={c.label}
                className="bg-white rounded-xl p-5"
                style={{ border }}
              >
                <p
                  className={`font-serif italic text-[32px] ${c.color} leading-none mb-1.5`}
                >
                  {c.value}
                </p>
                <p className="text-[12px] font-sans font-normal text-stone tracking-[0.04em]">
                  {c.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
