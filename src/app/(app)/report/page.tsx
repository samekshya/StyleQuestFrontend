"use client";

import React, { useEffect, useState } from "react";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Shirt } from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { StatCardSkeleton } from "@/components/ui/Skeleton";
import api from "@/lib/api";
import toast from "react-hot-toast";

interface ReportData {
  outfitsWorn: number;
  mostWornItem: string;
  topOccasion: string;
  mostUsed?: { item: string; count: number }[];
}

const border = "0.5px solid #E5E3DC";

const fallbackMostUsed = [
  { item: "White tee", count: 6 },
  { item: "Blue jeans", count: 5 },
  { item: "Black blazer", count: 4 },
  { item: "White sneakers", count: 4 },
  { item: "Denim jacket", count: 2 },
];

const suggestedFocus = [
  {
    title: "More formal looks",
    desc: "You have not worn formal outfits this week. Try pairing your black blazer with tailored trousers.",
  },
  {
    title: "Try your blue coat",
    desc: "This item has not been worn in 14 days. It pairs well with your white tee on cold mornings.",
  },
  {
    title: "Add accessories",
    desc: "A watch or a simple belt would elevate your casual looks without adding new clothing.",
  },
];

const formatWeekRange = () => {
  const end = new Date();
  const start = new Date();
  start.setDate(end.getDate() - 6);
  const opts: Intl.DateTimeFormatOptions = { month: "long", day: "numeric" };
  return `${start.toLocaleDateString("en-GB", opts)} to ${end.toLocaleDateString("en-GB", opts)}`;
};

export default function ReportPage() {
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<ReportData>("/report/weekly")
      .then((r) => setData(r.data))
      .catch(() => toast.error("Could not load report"))
      .finally(() => setLoading(false));
  }, []);

  const mostUsed =
    data?.mostUsed && data.mostUsed.length > 0
      ? data.mostUsed
      : fallbackMostUsed;

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif italic text-[36px] text-obsidian leading-none mb-2.5">
          Your weekly style report
        </h1>
        <p className="text-[13px] font-sans font-light text-stone">
          {formatWeekRange()}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-5 mb-8">
        {loading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <StatCard
              title="Outfits worn"
              value={data?.outfitsWorn ?? 12}
              valueColor="emerald"
            />
            <StatCard
              title="Most worn item"
              value={data?.mostWornItem || "White tee"}
              valueColor="obsidian"
            />
            <StatCard
              title="Top occasion"
              value={data?.topOccasion || "Casual"}
              valueColor="sapphire"
            />
          </>
        )}
      </div>

      <div className="bg-white rounded-xl p-6 mb-8" style={{ border }}>
        <h2 className="font-serif italic text-[22px] text-obsidian mb-1">
          Most used items
        </h2>
        <p className="text-[12px] font-sans font-light text-stone mb-6">
          Times worn in the past week
        </p>
        <ResponsiveContainer width="100%" height={mostUsed.length * 44 + 40}>
          <ScatterChart
            layout="horizontal"
            margin={{ top: 8, right: 24, bottom: 8, left: 8 }}
          >
            <XAxis
              type="number"
              dataKey="count"
              domain={[0, "dataMax + 1"]}
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 11,
                fontFamily: "var(--font-sora)",
                fill: "#888780",
              }}
            />
            <YAxis
              type="category"
              dataKey="item"
              width={110}
              axisLine={false}
              tickLine={false}
              tick={{
                fontSize: 11,
                fontFamily: "var(--font-sora)",
                fill: "#888780",
              }}
            />
            <Tooltip
              cursor={{ stroke: "#E5E3DC", strokeWidth: 1 }}
              contentStyle={{
                background: "#FFFFFF",
                border: "0.5px solid #E5E3DC",
                borderRadius: "8px",
                color: "#0D0D0B",
                fontFamily: "var(--font-sora)",
                fontSize: "12px",
              }}
              formatter={(value) => [`${value} wears`, ""]}
            />
            <Scatter data={mostUsed} fill="#0F7B6F" shape="circle" />
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      <h2 className="font-serif italic text-[22px] text-obsidian mb-5">
        Suggested focus
      </h2>
      <div className="grid grid-cols-3 gap-5">
        {suggestedFocus.map((card) => (
          <div
            key={card.title}
            className="bg-white rounded-xl p-6"
            style={{ border }}
          >
            <div
              className="w-12 h-12 bg-ivory rounded-lg flex items-center justify-center mb-4"
              style={{ border }}
            >
              <Shirt className="h-5 w-5 text-stone" strokeWidth={1.5} />
            </div>
            <h3 className="font-serif italic text-[16px] text-obsidian mb-2">
              {card.title}
            </h3>
            <p className="text-[12px] font-sans font-light text-stone leading-relaxed">
              {card.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
