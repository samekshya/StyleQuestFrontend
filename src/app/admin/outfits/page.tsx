"use client";

import React, { useEffect, useState } from "react";
import { Search, Shirt, Sparkles } from "lucide-react";
import api from "@/lib/api";
import toast from "react-hot-toast";
import type { Outfit } from "@/types";
import { Tag } from "@/components/ui/Tag";

const border = "0.5px solid #E5E3DC";

export default function AdminOutfitsPage() {
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [occasionFilter, setOccasionFilter] = useState("all");

  useEffect(() => {
    api
      .get<Outfit[]>("/admin/outfits")
      .then((r) => setOutfits(r.data))
      .catch(() => toast.error("Could not load outfits"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = outfits.filter((o) => {
    const matchSearch = o.name.toLowerCase().includes(search.toLowerCase());
    const matchOcc = occasionFilter === "all" || o.occasion === occasionFilter;
    return matchSearch && matchOcc;
  });

  const occasions = ["all", ...Array.from(new Set(outfits.map((o) => o.occasion).filter(Boolean)))];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif italic text-[36px] text-obsidian leading-none mb-1">Outfits</h1>
        <p className="text-[13px] font-sans font-light text-stone">{outfits.length} outfits generated</p>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center h-10 bg-white rounded-lg flex-1 max-w-[360px]" style={{ border }}>
          <Search className="h-4 w-4 text-stone ml-3.5 flex-shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search outfits"
            className="flex-1 h-full px-3 text-[13px] font-sans font-light text-obsidian placeholder:text-stone/50 focus:outline-none bg-transparent"
          />
        </div>
        <select
          value={occasionFilter}
          onChange={(e) => setOccasionFilter(e.target.value)}
          className="h-10 px-3 text-[12px] font-sans text-obsidian bg-white rounded-lg appearance-none cursor-pointer focus:outline-none"
          style={{ border }}
        >
          {occasions.map((o) => (
            <option key={o} value={o}>
              {o === "all" ? "All occasions" : o}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-4 gap-5">
        {loading
          ? Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl overflow-hidden animate-pulse" style={{ border }}>
                <div className="h-[180px] bg-parchment/70" />
                <div className="p-4 space-y-2">
                  <div className="h-3 bg-parchment/70 rounded w-3/4" />
                  <div className="h-2.5 bg-parchment/50 rounded w-1/2" />
                </div>
              </div>
            ))
          : filtered.map((outfit) => (
              <div key={outfit.id} className="bg-white rounded-xl overflow-hidden" style={{ border }}>
                <div className="h-[180px] bg-ivory flex items-center justify-center">
                  <Shirt className="h-12 w-12 text-parchment" />
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-serif italic text-[14px] text-obsidian leading-tight">{outfit.name}</h3>
                    {outfit.isAiGenerated && (
                      <Sparkles className="h-3.5 w-3.5 text-sapphire flex-shrink-0 mt-0.5" />
                    )}
                  </div>
                  {outfit.occasion && (
                    <Tag variant="occasion">{outfit.occasion}</Tag>
                  )}
                </div>
              </div>
            ))}
      </div>

      {!loading && filtered.length === 0 && (
        <div className="py-16 text-center">
          <p className="text-[13px] font-sans font-light text-stone">No outfits match your search.</p>
        </div>
      )}
    </div>
  );
}
