"use client";

import React, { useState, useEffect } from "react";
import { Sparkles, Sun, ShoppingBag, ChevronDown, Shirt } from "lucide-react";
import { useAuthContext } from "@/context/AuthContext";
import { useOutfits } from "@/hooks/useOutfits";
import { useWardrobe } from "@/hooks/useWardrobe";
import { OutfitCard } from "@/components/features/OutfitCard";
import { OutfitCardSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";

const occasionOptions = ["casual", "work", "college", "date-night", "gym", "formal"];
const weatherOptions = ["sunny", "cloudy", "rainy", "cold"];

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};

const formatOption = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1).replace("-", " ");

export default function DashboardPage() {
  const { user } = useAuthContext();
  const firstName = user?.name?.split(" ")[0] || "there";
  const { outfits, loading, error, fetchOutfits, toggleFavourite } = useOutfits();
  const { items } = useWardrobe();
  const [occasion, setOccasion] = useState("");
  const [weather, setWeather] = useState("");
  const [hasFiltered, setHasFiltered] = useState(false);
  const [lastUpdated, setLastUpdated] = useState("");

  useEffect(() => {
    if (!loading) {
      setLastUpdated(
        new Date().toLocaleTimeString([], {
          hour: "numeric",
          minute: "2-digit",
        })
      );
    }
  }, [loading]);

  const handleApply = () => {
    setHasFiltered(Boolean(occasion || weather));
    fetchOutfits({
      occasion: occasion || undefined,
      weather: weather || undefined,
    });
  };

  const handleClearFilters = () => {
    setOccasion("");
    setWeather("");
    setHasFiltered(false);
    fetchOutfits();
  };

  const border = "0.5px solid #E5E3DC";
  const selectClass =
    "h-9 w-[140px] appearance-none bg-white rounded-lg text-[12px] font-sans font-light text-obsidian pl-8 pr-7 focus:outline-none focus:shadow-[0_0_0_3px_rgba(15,123,111,0.15)] transition-all cursor-pointer";

  return (
    <div>
      <div className="mb-5">
        <h1 className="font-serif italic text-[36px] text-obsidian leading-none mb-2.5">
          {getGreeting()}, {firstName}.
        </h1>
        <p className="text-[13px] font-sans font-light text-stone">
          Here are today&apos;s outfit suggestions based on your wardrobe and
          the weather.
        </p>
      </div>

      <div
        className="bg-sapphire-light rounded-lg mb-6 flex items-center justify-between gap-4"
        style={{ padding: "10px 20px" }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles className="h-3.5 w-3.5 text-sapphire flex-shrink-0" />
          <span className="text-[12px] font-sans font-light text-sapphire truncate">
            AI generated {outfits.length} outfit combinations from your{" "}
            {items.length} wardrobe items
          </span>
        </div>
        <span className="text-[11px] font-sans font-light text-stone flex-shrink-0">
          Last updated {lastUpdated || "just now"}
        </span>
      </div>

      <div
        className="bg-white rounded-xl px-5 py-4 mb-8 flex flex-wrap items-center gap-3"
        style={{ border }}
      >
        <span className="text-[11px] font-sans font-normal text-stone tracking-[0.08em] mr-1">
          Filter by
        </span>

        <div className="relative">
          <ShoppingBag className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-stone pointer-events-none" />
          <select
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
            className={selectClass}
            style={{ border }}
          >
            <option value="">All occasions</option>
            {occasionOptions.map((o) => (
              <option key={o} value={o}>
                {formatOption(o)}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-stone pointer-events-none" />
        </div>

        <div className="relative">
          <Sun className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-stone pointer-events-none" />
          <select
            value={weather}
            onChange={(e) => setWeather(e.target.value)}
            className={selectClass}
            style={{ border }}
          >
            <option value="">All weather</option>
            {weatherOptions.map((w) => (
              <option key={w} value={w}>
                {formatOption(w)}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-stone pointer-events-none" />
        </div>

        <button
          onClick={handleApply}
          className="h-9 px-5 rounded-lg text-[12px] font-sans font-medium text-emerald hover:bg-emerald-light transition-colors"
          style={{ border: "1px solid #0F7B6F" }}
        >
          Apply
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <OutfitCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={() => fetchOutfits()} />
      ) : (
        <div className="grid grid-cols-3 gap-5">
          {outfits.slice(0, 6).map((outfit) => (
            <OutfitCard
              key={outfit.id}
              outfit={outfit}
              onToggleFavourite={toggleFavourite}
            />
          ))}
        </div>
      )}

      {!loading && !error && outfits.length === 0 && (
        <div className="flex flex-col items-center text-center py-20">
          <Shirt className="h-12 w-12 text-stone mb-4" strokeWidth={1.5} />
          <p className="font-serif italic text-[22px] text-obsidian mb-2">
            {hasFiltered ? "No outfits found" : "No outfits yet"}
          </p>
          <p className="text-[13px] font-sans font-light text-stone mb-5">
            {hasFiltered
              ? "Try adjusting your occasion or weather filters to see more suggestions."
              : "Add items to your wardrobe to get AI outfit suggestions."}
          </p>
          {hasFiltered && (
            <button
              onClick={handleClearFilters}
              className="h-9 px-4 rounded-lg text-[12px] font-sans font-medium text-emerald hover:bg-emerald-light transition-colors"
            >
              Clear filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
