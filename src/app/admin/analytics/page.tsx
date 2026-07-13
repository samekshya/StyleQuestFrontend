"use client";

import React from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Users, Shirt, Sparkles, TrendingUp } from "lucide-react";

const border = "0.5px solid #E5E3DC";

const signupData = [
  { month: "Jan", users: 24 },
  { month: "Feb", users: 38 },
  { month: "Mar", users: 52 },
  { month: "Apr", users: 47 },
  { month: "May", users: 68 },
  { month: "Jun", users: 81 },
];

const outfitData = [
  { month: "Jan", outfits: 140 },
  { month: "Feb", outfits: 210 },
  { month: "Mar", outfits: 290 },
  { month: "Apr", outfits: 250 },
  { month: "May", outfits: 380 },
  { month: "Jun", outfits: 430 },
];

const occasionBreakdown = [
  { occasion: "Casual", count: 45 },
  { occasion: "Work", count: 30 },
  { occasion: "Formal", count: 15 },
  { occasion: "Date", count: 10 },
];

export default function AdminAnalyticsPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif italic text-[36px] text-obsidian leading-none mb-1">Analytics</h1>
        <p className="text-[13px] font-sans font-light text-stone">Platform growth and usage metrics.</p>
      </div>

      <div className="grid grid-cols-4 gap-5 mb-8">
        {[
          { label: "Total signups", value: "310", icon: Users, color: "text-sapphire", bg: "bg-sapphire-light" },
          { label: "Outfits generated", value: "1,700", icon: Sparkles, color: "text-emerald", bg: "bg-emerald-light" },
          { label: "Items uploaded", value: "8,240", icon: Shirt, color: "text-ruby", bg: "bg-ruby-light" },
          { label: "Avg session time", value: "6m", icon: TrendingUp, color: "text-teal", bg: "bg-teal-light" },
        ].map((c) => (
          <div key={c.label} className="bg-white rounded-xl p-5" style={{ border }}>
            <div className={`w-10 h-10 rounded-lg ${c.bg} flex items-center justify-center mb-4`}>
              <c.icon className={`h-4 w-4 ${c.color}`} />
            </div>
            <p className={`font-serif italic text-[40px] leading-none ${c.color} mb-1`}>{c.value}</p>
            <p className="text-[12px] font-sans font-normal text-stone tracking-[0.04em]">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl p-6" style={{ border }}>
          <h2 className="font-serif italic text-[20px] text-obsidian mb-6">User signups</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={signupData}>
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fontFamily: "var(--font-sora)", fill: "#888780" }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fontFamily: "var(--font-sora)", fill: "#888780" }}
                width={28}
              />
              <Tooltip
                contentStyle={{
                  background: "#0D0D0B",
                  border: "none",
                  borderRadius: "8px",
                  color: "#F7F5F0",
                  fontFamily: "var(--font-sora)",
                  fontSize: "12px",
                }}
              />
              <Line type="monotone" dataKey="users" stroke="#0F7B6F" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-6" style={{ border }}>
          <h2 className="font-serif italic text-[20px] text-obsidian mb-6">Outfits generated</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={outfitData} barSize={28}>
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fontFamily: "var(--font-sora)", fill: "#888780" }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fontFamily: "var(--font-sora)", fill: "#888780" }}
                width={36}
              />
              <Tooltip
                contentStyle={{
                  background: "#0D0D0B",
                  border: "none",
                  borderRadius: "8px",
                  color: "#F7F5F0",
                  fontFamily: "var(--font-sora)",
                  fontSize: "12px",
                }}
                cursor={{ fill: "rgba(229,227,220,0.3)" }}
              />
              <Bar dataKey="outfits" fill="#0F7B6F" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6" style={{ border }}>
        <h2 className="font-serif italic text-[20px] text-obsidian mb-6">Occasion breakdown</h2>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={occasionBreakdown} layout="vertical" barSize={20}>
            <XAxis
              type="number"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fontFamily: "var(--font-sora)", fill: "#888780" }}
            />
            <YAxis
              type="category"
              dataKey="occasion"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fontFamily: "var(--font-sora)", fill: "#888780" }}
              width={56}
            />
            <Tooltip
              contentStyle={{
                background: "#0D0D0B",
                border: "none",
                borderRadius: "8px",
                color: "#F7F5F0",
                fontFamily: "var(--font-sora)",
                fontSize: "12px",
              }}
              cursor={{ fill: "rgba(229,227,220,0.3)" }}
            />
            <Bar dataKey="count" fill="#1E56A0" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
