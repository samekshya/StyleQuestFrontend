"use client";

import { useState, useEffect, useCallback } from "react";
import api from "@/lib/api";
import type { WardrobeItem } from "@/types";
import toast from "react-hot-toast";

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
      const response = await api.get<{ success: boolean; count: number; items: WardrobeItem[] }>(
        `/wardrobe?${params.toString()}`
      );
      setItems(response.data.items);
    } catch {
      setError("Failed to load wardrobe items");
    } finally {
      setLoading(false);
    }
  }, []);

  const addItem = async (item: Partial<WardrobeItem> | FormData) => {
    try {
      const isFormData = item instanceof FormData;
      const response = await api.post<{ success: boolean; item: WardrobeItem }>(
        "/wardrobe",
        item,
        {
          headers: isFormData
            ? { "Content-Type": "multipart/form-data" }
            : undefined,
        }
      );
      setItems((prev) => [response.data.item, ...prev]);
      toast.success("Added to your wardrobe");
      return response.data.item;
    } catch {
      toast.error("Failed to add item");
      throw new Error("Failed to add item");
    }
  };

  const updateItem = async (id: string, data: Partial<WardrobeItem>) => {
    try {
      const response = await api.put<WardrobeItem>(`/wardrobe/${id}`, data);
      setItems((prev) =>
        prev.map((item) => (item.id === id ? response.data : item))
      );
      toast.success("Item updated");
      return response.data;
    } catch {
      toast.error("Failed to update item");
      throw new Error("Failed to update item");
    }
  };

  const deleteItem = async (id: string) => {
    try {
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
