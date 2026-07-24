"use client";

import React from "react";
import Link from "next/link";
import { Heart, Sparkles, ArrowRight, Shirt } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tag } from "@/components/ui/Tag";
import { sanitize } from "@/lib/sanitize";
import type { Outfit } from "@/types";

interface OutfitCardProps {
  outfit: Outfit;
  onToggleFavourite: (id: string) => void;
}

export const OutfitCard = ({ outfit, onToggleFavourite }: OutfitCardProps) => {
  return (
    <div
      className="bg-white rounded-xl overflow-hidden flex flex-col"
      style={{ border: "0.5px solid #E5E3DC" }}
    >
      <div className="h-[200px] bg-ivory flex items-center justify-center flex-shrink-0">
        {outfit.imageUrl ? (
          <img
            src={outfit.imageUrl}
            alt={outfit.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <Shirt className="h-8 w-8 text-stone" strokeWidth={1.5} />
        )}
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-3 mb-3">
          {/* SECURITY: XSS sanitization - outfit fields originate from user or AI data */}
          <h3 className="font-serif italic text-[17px] text-obsidian leading-tight">
            {sanitize(outfit.name)}
          </h3>
          <button
            onClick={() => onToggleFavourite(outfit.id)}
            className="p-0.5 flex-shrink-0 transition-transform hover:scale-110 active:scale-95"
            aria-label={
              outfit.isFavourite
                ? "Remove from favourites"
                : "Save to favourites"
            }
          >
            <Heart
              className={cn(
                "h-[18px] w-[18px] transition-colors",
                outfit.isFavourite
                  ? "fill-ruby text-ruby"
                  : "text-stone hover:text-ruby/50"
              )}
            />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-3">
          <Tag variant="occasion">{sanitize(outfit.occasion)}</Tag>
          {outfit.weather && (
            <Tag variant="weather">{sanitize(outfit.weather)}</Tag>
          )}
        </div>

        <div className="mb-4">
          <span className="inline-flex items-center gap-1.5 bg-sapphire-light rounded px-2.5 py-1.5">
            <Sparkles className="h-3.5 w-3.5 text-sapphire flex-shrink-0" />
            <span className="text-[11px] font-sans font-medium text-sapphire">
              {outfit.confidence}% match
            </span>
          </span>
        </div>

        <div className="h-px bg-parchment mb-4 mt-auto" />

        <div className="flex items-center justify-between">
          <Link
            href={`/outfit/${outfit.id}`}
            className="text-[12px] font-sans text-emerald hover:underline underline-offset-2"
          >
            View details
          </Link>
          <Link href={`/outfit/${outfit.id}`} aria-label="View outfit details">
            <ArrowRight className="h-3.5 w-3.5 text-emerald" />
          </Link>
        </div>
      </div>
    </div>
  );
};
