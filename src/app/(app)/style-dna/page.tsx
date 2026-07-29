"use client";

import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  AlertTriangle,
  TrendingUp,
  Lightbulb,
  Award,
  type LucideIcon,
} from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { StatCardSkeleton, Skeleton } from "@/components/ui/Skeleton";
import api from "@/lib/api";
import toast from "react-hot-toast";
import type { StyleDNA, StyleInsight } from "@/types";

const border = "0.5px solid #E5E3DC";

const colourFamilyHex: Record<string, string> = {
  black: "#2C2C2A",
  white: "#E5E3DC",
  blue: "#1E3A5F",
  green: "#2D6A4F",
  red: "#7B2D3E",
  "warm neutrals": "#C9A86C",
  other: "#888780",
};

const resolveFamilyHex = (family: string) => {
  const key = family.toLowerCase().replace(/[_-]/g, " ").trim();
  if (colourFamilyHex[key]) return colourFamilyHex[key];
  if (key.includes("warm")) return colourFamilyHex["warm neutrals"];
  return colourFamilyHex.other;
};

const formatFamily = (family: string) => {
  const label = family.replace(/[_-]/g, " ");
  return label.charAt(0).toUpperCase() + label.slice(1);
};

const insightStyles: Record<
  StyleInsight["type"],
  { icon: LucideIcon; accent: string }
> = {
  tip: { icon: Lightbulb, accent: "#C9A86C" },
  warning: { icon: AlertTriangle, accent: "#C4314B" },
  achievement: { icon: Award, accent: "#14B8A6" },
  improvement: { icon: TrendingUp, accent: "#1E56A0" },
};

export default function StyleDNAPage() {
  const [data, setData] = useState<StyleDNA | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // The backend's StyleDNA record stores the field as `archetype`; the UI's
    // `dominantStyle` is the display name for the same value.
    type StyleDNARecord = Omit<StyleDNA, "dominantStyle"> & { archetype?: string };

    api
      .get<{ success: boolean; dna: StyleDNARecord }>("/report/style-dna")
      .then((r) => {
        const dna = r.data.dna;
        setData({ ...dna, dominantStyle: dna.archetype || "" });
      })
      .catch(() => toast.error("Something went wrong. Please try again."))
      .finally(() => setLoading(false));
  }, []);

  const colourSegments = Object.entries(data?.colourDistribution || {}).map(
    ([family, pct]) => ({
      label: formatFamily(family),
      pct,
      color: resolveFamilyHex(family),
    })
  );

  const insights = data?.insights || [];
  const monthlyScores = data?.monthlyScores || [];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif italic text-[36px] text-obsidian leading-none mb-2.5">
          Your style profile
        </h1>
        <p className="text-[13px] font-sans font-light text-stone">
          A living portrait of your aesthetic, built from your wardrobe.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-5 mb-8">
        {loading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <StatCard
              title="Dominant archetype"
              value={data?.dominantStyle || "Not enough data"}
              valueColor="obsidian"
            />
            <StatCard
              title="Style score"
              value={data ? `${data.styleScore}%` : "0%"}
              valueColor="emerald"
              subtitle="Based on wardrobe cohesion and variety"
            />
          </>
        )}
      </div>

      <div className="bg-white rounded-xl p-6 mb-8" style={{ border }}>
        <h2 className="font-serif italic text-[22px] text-obsidian mb-6">
          Colour distribution
        </h2>
        {loading ? (
          <Skeleton className="h-7 w-full" />
        ) : colourSegments.length === 0 ? (
          <p className="text-[13px] font-sans font-light text-stone">
            Add items to your wardrobe to see your colour profile.
          </p>
        ) : (
          <>
            <div className="flex h-7 rounded-lg overflow-hidden gap-0.5 bg-white mb-4">
              {colourSegments.map((seg) => (
                <div
                  key={seg.label}
                  title={`${seg.label} ${seg.pct}%`}
                  style={{ width: `${seg.pct}%`, backgroundColor: seg.color }}
                />
              ))}
            </div>
            <div className="flex gap-6 flex-wrap">
              {colourSegments.map((seg) => (
                <span
                  key={seg.label}
                  className="text-[12px] font-sans font-normal"
                  style={{ color: seg.color }}
                >
                  {seg.label} {seg.pct}%
                </span>
              ))}
            </div>
          </>
        )}
      </div>

      {(loading || insights.length > 0) && (
        <div className="grid grid-cols-3 gap-5 mb-8">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => (
                <StatCardSkeleton key={i} />
              ))
            : insights.map((insight, i) => {
                const { icon: Icon, accent } =
                  insightStyles[insight.type] || insightStyles.tip;
                return (
                  <div
                    key={`${insight.title}-${i}`}
                    className="bg-white rounded-xl p-6"
                    style={{ border, borderLeft: `3px solid ${accent}` }}
                  >
                    <Icon className="h-5 w-5 mb-4" style={{ color: accent }} />
                    <h3 className="font-serif italic text-[16px] text-obsidian mb-2">
                      {insight.title}
                    </h3>
                    <p className="text-[12px] font-sans font-light text-stone leading-relaxed">
                      {insight.description}
                    </p>
                  </div>
                );
              })}
        </div>
      )}

      <div className="bg-white rounded-xl p-6" style={{ border }}>
        <h2 className="font-serif italic text-[22px] text-obsidian mb-1">
          Style evolution
        </h2>
        <p className="text-[12px] font-sans font-light text-stone mb-6">
          Wardrobe cohesion score over recent months
        </p>
        {loading ? (
          <Skeleton className="h-[200px] w-full" />
        ) : monthlyScores.length === 0 ? (
          <p className="text-[13px] font-sans font-light text-stone">
            Your score history will appear here as you use StyleQuest.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyScores} barSize={28}>
              <XAxis
                dataKey="month"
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
                domain={[0, 100]}
                width={28}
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
                cursor={{ fill: "rgba(229,227,220,0.3)" }}
              />
              <Bar dataKey="score" fill="#0F7B6F" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
