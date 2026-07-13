"use client";

import React, { useEffect, useState } from "react";
import { Search, Shirt } from "lucide-react";
import api from "@/lib/api";
import toast from "react-hot-toast";
import type { WardrobeItem } from "@/types";

const border = "0.5px solid #E5E3DC";

export default function AdminWardrobePage() {
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  useEffect(() => {
    api
      .get<WardrobeItem[]>("/admin/wardrobe")
      .then((r) => setItems(r.data))
      .catch(() => toast.error("Could not load wardrobe items"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = items.filter((item) => {
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = categoryFilter === "all" || item.category === categoryFilter;
    return matchSearch && matchCat;
  });

  const categories = ["all", ...Array.from(new Set(items.map((i) => i.category)))];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif italic text-[36px] text-obsidian leading-none mb-1">Wardrobe</h1>
        <p className="text-[13px] font-sans font-light text-stone">{items.length} items across all users</p>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center h-10 bg-white rounded-lg flex-1 max-w-[360px]" style={{ border }}>
          <Search className="h-4 w-4 text-stone ml-3.5 flex-shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search items"
            className="flex-1 h-full px-3 text-[13px] font-sans font-light text-obsidian placeholder:text-stone/50 focus:outline-none bg-transparent"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="h-10 px-3 text-[12px] font-sans text-obsidian bg-white rounded-lg appearance-none cursor-pointer focus:outline-none"
          style={{ border }}
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === "all" ? "All categories" : c}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-5 gap-4">
        {loading
          ? Array.from({ length: 15 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl overflow-hidden animate-pulse" style={{ border }}>
                <div className="h-[140px] bg-parchment/70" />
                <div className="p-3 space-y-2">
                  <div className="h-3 bg-parchment/70 rounded w-3/4" />
                  <div className="h-2.5 bg-parchment/50 rounded w-1/2" />
                </div>
              </div>
            ))
          : filtered.map((item) => (
              <div key={item.id} className="bg-white rounded-xl overflow-hidden" style={{ border }}>
                <div className="h-[140px] bg-ivory flex items-center justify-center">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                  ) : (
                    <Shirt className="h-10 w-10 text-parchment" />
                  )}
                </div>
                <div className="p-3">
                  <p className="font-serif italic text-[13px] text-obsidian truncate">{item.name}</p>
                  <p className="text-[11px] font-sans font-light text-stone mt-0.5">{item.category}</p>
                </div>
              </div>
            ))}
      </div>

      {!loading && filtered.length === 0 && (
        <div className="py-16 text-center">
          <p className="text-[13px] font-sans font-light text-stone">No items match your search.</p>
        </div>
      )}
    </div>
  );
}
