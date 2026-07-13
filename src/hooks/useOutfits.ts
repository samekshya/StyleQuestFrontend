"use client";

import { useState, useEffect, useCallback } from "react";
import api from "@/lib/api";
import type { Outfit } from "@/types";
import toast from "react-hot-toast";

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
        const response = await api.get<Outfit[]>(
          `/outfits?${params.toString()}`
        );
        setOutfits(response.data);
      } catch {
        setError("Failed to load outfits");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const fetchSaved = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get<Outfit[]>("/outfits/saved");
      setOutfits(response.data);
    } catch {
      setError("Failed to load saved outfits");
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleFavourite = async (id: string) => {
    const wasFavourite = outfits.find((o) => o.id === id)?.isFavourite;
    try {
      await api.patch(`/outfits/${id}/favourite`);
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
