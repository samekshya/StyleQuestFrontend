"use client";

import { useState, useEffect, useCallback } from "react";
import api from "@/lib/api";
import type { WardrobeItem } from "@/types";
import toast from "react-hot-toast";

/**
 * GET /wardrobe answers with an envelope: { count, items: [...] }.
 *
 * Storing that object straight into state is what caused "items.map is not a
 * function" on the wardrobe grid. Both the envelope and a bare array are
 * accepted here, and anything else collapses to an empty list, so `items` is
 * always an array no matter what the endpoint returns.
 */
const readItemList = (payload: unknown): WardrobeItem[] => {
  if (Array.isArray(payload)) return payload as WardrobeItem[];
  if (payload && typeof payload === "object") {
    const wrapped = (payload as { items?: unknown }).items;
    if (Array.isArray(wrapped)) return wrapped as WardrobeItem[];
  }
  return [];
};

/**
 * Create and update answer with the saved item, either bare or wrapped as
 * { item }. Returns null when the body is not a usable object, so a caller can
 * re-read the list instead of pushing an unusable value into state.
 */
const readItem = (payload: unknown): WardrobeItem | null => {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return null;
  }
  const wrapped = (payload as { item?: unknown }).item;
  if (wrapped && typeof wrapped === "object" && !Array.isArray(wrapped)) {
    return wrapped as WardrobeItem;
  }
  return payload as WardrobeItem;
};

export const useWardrobe = () => {
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = useCallback(async (filters?: {
    category?: string;
    occasion?: string;
    search?: string;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (filters?.category) params.append("category", filters.category);
      if (filters?.occasion) params.append("occasion", filters.occasion);
      if (filters?.search) params.append("search", filters.search);
      const response = await api.get<unknown>(`/wardrobe?${params.toString()}`);
      setItems(readItemList(response.data));
    } catch {
      // A failed load must not leave a stale or half-read list on screen.
      setItems([]);
      setError("Failed to load wardrobe items");
    } finally {
      setLoading(false);
    }
  }, []);

  const addItem = async (item: Partial<WardrobeItem> | FormData) => {
    try {
      const isFormData = item instanceof FormData;
      const response = await api.post<unknown>("/wardrobe", item, {
        headers: isFormData
          ? { "Content-Type": "multipart/form-data" }
          : undefined,
      });
      const created = readItem(response.data);
      if (created) {
        setItems((prev) => [created, ...prev]);
      } else {
        // The item was saved but the body could not be read; re-read the list
        // rather than putting an unusable value in front of the user.
        await fetchItems();
      }
      toast.success("Added to your wardrobe");
      return created;
    } catch {
      toast.error("Failed to add item");
      throw new Error("Failed to add item");
    }
  };

  const updateItem = async (id: string, data: Partial<WardrobeItem>) => {
    try {
      const response = await api.put<unknown>(`/wardrobe/${id}`, data);
      const updated = readItem(response.data);
      if (updated) {
        setItems((prev) =>
          prev.map((item) => (item.id === id ? updated : item))
        );
      } else {
        await fetchItems();
      }
      toast.success("Item updated");
      return updated;
    } catch {
      toast.error("Failed to update item");
      throw new Error("Failed to update item");
    }
  };

  const deleteItem = async (id: string) => {
    try {
      // Nothing is read from the response body, so an envelope here is
      // harmless: the row is removed by the id the caller already had.
      await api.delete(`/wardrobe/${id}`);
      setItems((prev) => prev.filter((item) => item.id !== id));
      toast.success("Item removed");
    } catch {
      toast.error("Failed to remove item");
    }
  };

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  return { items, loading, error, fetchItems, addItem, updateItem, deleteItem };
};
