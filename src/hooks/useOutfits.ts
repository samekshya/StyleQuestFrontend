"use client";

import { useState, useEffect, useCallback } from "react";
import api from "@/lib/api";
import type { Outfit, WardrobeItem } from "@/types";
import toast from "react-hot-toast";

// Raw outfits come back from the backend as Mongoose documents: "_id" instead
// of "id", and "aiConfidence" instead of "confidence". Map them onto the
// frontend's Outfit shape so ids used for keys/links/favourite calls are real.
const normalizeItem = (raw: WardrobeItem & { _id?: string }): WardrobeItem => ({
  ...raw,
  id: raw.id ?? raw._id ?? "",
});

const normalizeOutfit = (
  raw: Outfit & { _id?: string; aiConfidence?: number }
): Outfit => ({
  ...raw,
  id: raw.id ?? raw._id ?? "",
  confidence: raw.confidence ?? raw.aiConfidence ?? 0,
  items: Array.isArray(raw.items) ? raw.items.map(normalizeItem) : [],
});

export const useOutfits = (autoFetch = true) => {
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [loading, setLoading] = useState(autoFetch);
  const [error, setError] = useState<string | null>(null);

  const fetchOutfits = useCallback(
    async (filters?: { occasion?: string; weather?: string }) => {
      try {
        setLoading(true);
        setError(null);
        const params = new URLSearchParams();
        if (filters?.occasion) params.append("occasion", filters.occasion);
        if (filters?.weather) params.append("weather", filters.weather);
        // Backend route is /outfits/suggestions; it returns { success, outfits, weather }.
        const response = await api.get<{ success: boolean; outfits: Outfit[] }>(
          `/outfits/suggestions?${params.toString()}`
        );
        setOutfits(response.data.outfits.map(normalizeOutfit));
      } catch {
        setError(
          "We couldn't load your outfit suggestions. Please check your connection and try again."
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const fetchSaved = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get<{ success: boolean; outfits: Outfit[] }>(
        "/outfits/saved"
      );
      setOutfits(response.data.outfits.map(normalizeOutfit));
    } catch {
      setError(
        "We couldn't load your saved outfits. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleFavourite = async (id: string) => {
    const wasFavourite = outfits.find((o) => o.id === id)?.isFavourite;
    try {
      // Backend route is POST /outfits/:id/favourite, not PATCH.
      await api.post(`/outfits/${id}/favourite`);
      setOutfits((prev) =>
        prev.map((o) =>
          o.id === id ? { ...o, isFavourite: !o.isFavourite } : o
        )
      );
      if (wasFavourite) {
        toast("Removed from favourites");
      } else {
        toast.success("Saved to favourites");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  const generateOutfit = async (filters: {
    occasion: string;
    weather?: string;
  }): Promise<Outfit | null> => {
    try {
      const response = await api.post<Outfit>("/outfits/generate", filters);
      return response.data;
    } catch {
      toast.error("Failed to generate outfit");
      return null;
    }
  };

  useEffect(() => {
    if (autoFetch) fetchOutfits();
  }, [autoFetch, fetchOutfits]);

  return {
    outfits,
    loading,
    error,
    fetchOutfits,
    fetchSaved,
    toggleFavourite,
    generateOutfit,
  };
};
