"use client";

import React, { useEffect, useState } from "react";
import { Users, Shirt, Sparkles } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import api from "@/lib/api";

const dauData = [
  { day: "Mon", users: 42 },
  { day: "Tue", users: 51 },
  { day: "Wed", users: 47 },
  { day: "Thu", users: 63 },
  { day: "Fri", users: 58 },
  { day: "Sat", users: 71 },
  { day: "Sun", users: 66 },
];

const border = "0.5px solid #E5E3DC";

interface AdminStats {
  totalUsers: number;
  totalItems: number;
  totalOutfits: number;
}

interface RecentUser {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

interface RecentOutfit {
  id: string;
  name: string;
  occasion: string;
  owner: { name: string; email: string } | null;
  createdAt: string;
}

// Raw admin documents come back as Mongoose docs ("_id", not "id").
const normalizeUser = (raw: RecentUser & { _id?: string }): RecentUser => ({
  ...raw,
  id: raw.id ?? raw._id ?? "",
});

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [recentUsers, setRecentUsers] = useState<RecentUser[]>([]);
  const [recentOutfits, setRecentOutfits] = useState<RecentOutfit[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    // "ignore" guards against this effect firing twice for the same mount
    // (React Strict Mode in dev re-runs effects once), so a stale response
    // from the first run can't overwrite state set by the second, and the
    // error path can't apply twice either.
    let ignore = false;

    const load = async () => {
      setLoading(true);
      setLoadError(false);
      try {
        const [s, u, o] = await Promise.all([
          // GET /admin/stats returns { success, data: { totalUsers, totalItems, totalOutfits } }.
          api.get<{ success: boolean; data: AdminStats }>("/admin/stats"),
          // GET /admin/users returns { success, total, page, users }.
          api.get<{ success: boolean; total: number; page: number; users: RecentUser[] }>(
            "/admin/users?limit=5&sort=newest"
          ),
          // GET /admin/outfits returns { success, count, outfits }.
          api.get<{ success: boolean; count: number; outfits: RecentOutfit[] }>(
            "/admin/outfits?limit=5&sort=newest"
          ),
        ]);
        if (ignore) return;
        setStats(s.data.data);
        setRecentUsers(u.data.users.map(normalizeUser));
        setRecentOutfits(o.data.outfits);
      } catch {
        if (ignore) return;
        // Silent: no toast, just fall back to empty state and show the
        // inline message below instead of the global error popup.
        setLoadError(true);
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    load();
    return () => {
      ignore = true;
    };
  }, []);

  const statCards = [
    { label: "Total users", value: stats?.totalUsers || 0, icon: Users, color: "text-sapphire", bg: "bg-sapphire-light" },
    { label: "Wardrobe items", value: stats?.totalItems || 0, icon: Shirt, color: "text-emerald", bg: "bg-emerald-light" },
    { label: "Outfits generated", value: stats?.totalOutfits || 0, icon: Sparkles, color: "text-ruby", bg: "bg-ruby-light" },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif italic text-[36px] text-obsidian leading-none mb-1">
          Admin dashboard
        </h1>
        <p className="text-[13px] font-sans font-light text-stone">Platform overview and recent activity.</p>
      </div>

      {loadError && (
        <p className="text-[13px] font-sans font-light text-stone text-center py-4 mb-4">
          Unable to load this data right now
        </p>
      )}

      <div className="grid grid-cols-3 gap-5 mb-8">
        {statCards.map((c) => (
          <div key={c.label} className="bg-white rounded-xl p-5" style={{ border }}>
            <div className={`w-10 h-10 rounded-lg ${c.bg} flex items-center justify-center mb-4`}>
              <c.icon className={`h-4 w-4 ${c.color}`} />
            </div>
            <p className={`font-serif italic text-[40px] leading-none ${c.color} mb-1`}>
              {loading ? "-" : c.value.toLocaleString()}
            </p>
            <p className="text-[12px] font-sans font-normal text-stone tracking-[0.04em]">
              {c.label}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl p-6 mb-8" style={{ border }}>
        <h2 className="font-serif italic text-[20px] text-obsidian mb-1">
          Daily active users
        </h2>
        <p className="text-[12px] font-sans font-light text-stone mb-6">
          Past 7 days
        </p>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={dauData} margin={{ top: 8, right: 16 }}>
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 11,
                fontFamily: "var(--font-sora)",
                fill: "#888780",
              }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 11,
                fontFamily: "var(--font-sora)",
                fill: "#888780",
              }}
              width={32}
            />
            <Tooltip
              contentStyle={{
                background: "#FFFFFF",
                border: "0.5px solid #E5E3DC",
                borderRadius: "8px",
                color: "#0D0D0B",
                fontFamily: "var(--font-sora)",
                fontSize: "12px",
              }}
              cursor={{ stroke: "#E5E3DC", strokeWidth: 1 }}
            />
            <Line
              type="monotone"
              dataKey="users"
              stroke="#0F7B6F"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: "#0F7B6F", stroke: "#FFFFFF", strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="flex gap-6">
        <div className="flex-1 bg-white rounded-xl p-6" style={{ border }}>
          <h2 className="font-serif italic text-[20px] text-obsidian mb-5">Recent users</h2>
          <table className="w-full">
            <thead>
              <tr>
                {["Name", "Email", "Role", "Joined"].map((h) => (
                  <th
                    key={h}
                    className="text-left text-[11px] font-sans font-normal text-stone tracking-[0.06em] pb-3"
                    style={{ borderBottom: border }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 4 }).map((__, j) => (
                        <td key={j} className="py-3 pr-4">
                          <div className="h-3 bg-parchment/70 rounded animate-pulse w-24" />
                        </td>
                      ))}
                    </tr>
                  ))
                : recentUsers.map((u) => (
                    <tr key={u.id} style={{ borderBottom: border }}>
                      <td className="py-3 pr-4">
                        <span className="text-[13px] font-sans text-obsidian">{u.name}</span>
                      </td>
                      <td className="py-3 pr-4">
                        <span className="text-[12px] font-sans font-light text-stone">{u.email}</span>
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`text-[10px] font-sans font-medium tracking-[0.04em] px-2 py-0.5 rounded-full ${
                            u.role === "admin"
                              ? "bg-ruby-light text-ruby"
                              : "bg-parchment text-stone"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3">
                        <span className="text-[12px] font-sans font-light text-stone">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </span>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>

        <div className="w-[320px] flex-shrink-0 bg-white rounded-xl p-6" style={{ border }}>
          <h2 className="font-serif italic text-[20px] text-obsidian mb-5">Recent outfits</h2>
          <div className="space-y-3">
            {loading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-14 bg-parchment/40 rounded-lg animate-pulse" />
                ))
              : recentOutfits.map((o) => (
                  <div key={o.id} className="py-3" style={{ borderBottom: border }}>
                    <p className="font-serif italic text-[14px] text-obsidian leading-tight">{o.name}</p>
                    <p className="text-[11px] font-sans text-stone mt-0.5">
                      {o.occasion} by {o.owner?.name ?? "Unknown"}
                    </p>
                  </div>
                ))}
          </div>
        </div>
      </div>
    </div>
  );
}
