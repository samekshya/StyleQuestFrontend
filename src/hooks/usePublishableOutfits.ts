"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  fetchPublishableOutfits,
  toCommunityError,
  type PublishableOutfit,
} from "@/lib/community";
import { REQUEST_CANCELLED, type ParsedApiError } from "@/lib/apiError";

/**
 * The outfits the backend will actually accept for publishing: the caller's
 * favourited and worn outfits. Auto-generated suggestions the user has neither
 * favourited nor worn are refused with OUTFIT_NOT_FOUND, so they are never
 * offered here.
 *
 * `enabled` keeps the request out of the initial page load - the list is only
 * needed once the publish dialog opens.
 */
export const usePublishableOutfits = (enabled: boolean) => {
  const [outfits, setOutfits] = useState<PublishableOutfit[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ParsedApiError | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    setError(null);
    try {
      const result = await fetchPublishableOutfits({
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      setOutfits(result);
    } catch (err) {
      const parsed = toCommunityError(
        err,
        "Your saved outfits could not be loaded. Please try again."
      );
      if (parsed.code === REQUEST_CANCELLED || controller.signal.aborted) return;
      setOutfits([]);
      setError(parsed);
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    void load();
    return () => controllerRef.current?.abort();
  }, [enabled, load]);

  return { outfits, loading, error, reload: load };
};
