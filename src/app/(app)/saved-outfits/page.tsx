"use client";

import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { useOutfits } from "@/hooks/useOutfits";
import { OutfitCard } from "@/components/features/OutfitCard";
import { OutfitCardSkeleton } from "@/components/ui/Skeleton";

const tabs = ["All", "Casual", "Office", "Date Night"];

export default function SavedOutfitsPage() {
  const { outfits, loading, fetchSaved, toggleFavourite } = useOutfits(false);
  const [activeTab, setActiveTab] = useState("All");

  useEffect(() => {
    fetchSaved();
  }, [fetchSaved]);

  const filtered =
    activeTab === "All"
      ? outfits
      : outfits.filter((o) =>
          o.occasion.toLowerCase() === activeTab.toLowerCase().replace(" ", "-")
        );

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif italic text-[36px] text-obsidian leading-none mb-2">
          Saved outfits
        </h1>
        <p className="text-[13px] font-sans font-light text-stone">
          Your curated favourites, always ready.
        </p>
      </div>

      <div
        className="flex items-center gap-0 mb-8 w-fit"
        style={{ borderBottom: "0.5px solid #E5E3DC" }}
      >
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-5 py-3 text-[13px] font-sans transition-all relative",
              activeTab === tab
                ? "text-obsidian font-medium"
                : "text-stone hover:text-obsidian font-light"
            )}
          >
            {tab}
            {activeTab === tab && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-obsidian" />
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => <OutfitCardSkeleton key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="font-serif italic text-[24px] text-obsidian mb-2">
            No saved outfits yet
          </p>
          <p className="text-[13px] font-sans font-light text-stone">
            Heart an outfit from your dashboard to save it here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-5">
          {filtered.map((outfit) => (
            <OutfitCard
              key={outfit.id}
              outfit={{ ...outfit, isFavourite: true }}
              onToggleFavourite={toggleFavourite}
            />
          ))}
        </div>
      )}
    </div>
  );
}
