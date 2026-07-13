"use client";

import React, { useEffect, useState } from "react";
import { HelpCircle, ArrowRight } from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { StatCardSkeleton } from "@/components/ui/Skeleton";
import api from "@/lib/api";
import type { GapAnalysis } from "@/types";
import toast from "react-hot-toast";

const border = "0.5px solid #E5E3DC";

export default function GapAnalysisPage() {
  const [data, setData] = useState<GapAnalysis | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<GapAnalysis>("/outfits/gap-analysis")
      .then((r) => setData(r.data))
      .catch(() => toast.error("Something went wrong. Please try again."))
      .finally(() => setLoading(false));
  }, []);

  const missingItems = data?.missingItems || [];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif italic text-[36px] text-obsidian leading-none mb-2.5">
          Wardrobe gap analysis
        </h1>
        <p className="text-[13px] font-sans font-light text-stone">
          Based on your wardrobe, here is what you are missing to complete
          more outfits.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-5 mb-10">
        {loading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <StatCard
              title="Total items"
              value={data?.totalItems ?? 0}
              valueColor="emerald"
            />
            <StatCard
              title="Complete outfits possible"
              value={data?.possibleOutfits ?? 0}
              valueColor="sapphire"
            />
            <StatCard
              title="Missing items"
              value={missingItems.length}
              valueColor="ruby"
            />
          </>
        )}
      </div>

      <div className="bg-parchment mb-10" style={{ height: "0.5px" }} />

      <h2 className="font-serif italic text-[22px] text-obsidian mb-5">
        Missing items
      </h2>

      {loading ? (
        <div className="grid grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
      ) : missingItems.length === 0 ? (
        <p className="text-[13px] font-sans font-light text-stone">
          No gaps detected. Your wardrobe covers all the essentials.
        </p>
      ) : (
        <div className="grid grid-cols-3 gap-5">
          {missingItems.slice(0, 6).map((gap) => (
            <div
              key={gap.name}
              className="bg-white rounded-xl p-5 flex flex-col items-center text-center"
              style={{ border }}
            >
              <div
                className="w-14 h-14 rounded-full bg-ivory flex items-center justify-center mb-4"
                style={{ border }}
              >
                <HelpCircle className="h-6 w-6 text-stone" strokeWidth={1.5} />
              </div>
              <h3 className="font-serif italic text-[16px] text-obsidian mb-1">
                {gap.name}
              </h3>
              <p className="text-[11px] font-sans font-light text-stone mb-4">
                {gap.category}
              </p>
              <button
                onClick={() => toast("Shopping suggestions coming soon")}
                className="flex items-center gap-1.5 text-[12px] font-sans font-medium text-emerald hover:text-emerald-dark transition-colors"
              >
                Find similar
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
