"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  DEFAULT_PAGE_SIZE,
  deleteCommunityPost,
  fetchCommunityFeed,
  toCommunityError,
} from "@/lib/community";
import { REQUEST_CANCELLED, type ParsedApiError } from "@/lib/apiError";
import type { CommunityPagination, CommunityPost } from "@/types";

/**
 * Owns the Community feed: one page of real backend posts, its pagination, and
 * deletion of the viewer's own posts.
 *
 * A failed request is reported as an error, never as an empty feed - the two
 * states are visually different and must not be confused. Nothing is cached or
 * invented locally: after a delete the page is re-read so the counts stay true.
 */
export const useCommunityFeed = () => {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [pagination, setPagination] = useState<CommunityPagination | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ParsedApiError | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  // Per-post failure, so the post that could not be deleted is the one that
  // shows the reason. Cleared when another delete is attempted.
  const [deleteError, setDeleteError] = useState<{
    postId: string;
    message: string;
  } | null>(null);
  // Announced in the page's aria-live region after a delete resolves.
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Aborts a superseded request so a slow page 1 cannot overwrite page 2.
  const controllerRef = useRef<AbortController | null>(null);

  const load = useCallback(async (targetPage: number) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    setError(null);
    try {
      const feed = await fetchCommunityFeed(
        { page: targetPage, limit: DEFAULT_PAGE_SIZE },
        { signal: controller.signal }
      );
      if (controller.signal.aborted) return;
      setPosts(feed.posts);
      setPagination(feed.pagination);
    } catch (err) {
      const parsed = toCommunityError(
        err,
        "The Community feed could not be loaded. Please try again."
      );
      // A cancelled request was replaced by a newer one - not a failure.
      if (parsed.code === REQUEST_CANCELLED || controller.signal.aborted) return;
      setPosts([]);
      setPagination(null);
      setError(parsed);
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(page);
    return () => controllerRef.current?.abort();
  }, [page, load]);

  const goToPage = useCallback(
    (next: number) => {
      const lastPage = Math.max(pagination?.totalPages ?? 1, 1);
      const target = Math.min(Math.max(Math.floor(next), 1), lastPage);
      setPage((current) => (current === target ? current : target));
    },
    [pagination?.totalPages]
  );

  const refresh = useCallback(() => {
    void load(page);
  }, [load, page]);

  /** Jump back to the newest posts, e.g. after publishing. */
  const showLatest = useCallback(() => {
    if (page === 1) void load(1);
    else setPage(1);
  }, [load, page]);

  const clearDeleteError = useCallback(() => setDeleteError(null), []);

  /**
   * Deletes one of the viewer's own posts. Resolves true only once the backend
   * has confirmed it, so the caller can keep its confirmation dialog open and
   * the card on screen until then. Nothing is hidden optimistically.
   */
  const removePost = useCallback(
    async (postId: string): Promise<boolean> => {
      if (deletingId) return false; // one delete at a time
      setDeletingId(postId);
      setDeleteError(null);
      setStatusMessage(null);
      try {
        const result = await deleteCommunityPost(postId);
        if (!result.success) {
          // A 2xx that did not confirm the delete is treated as a failure: the
          // post stays until the backend actually says it is gone.
          const message =
            "The post could not be confirmed as deleted. Please try again.";
          setDeleteError({ postId, message });
          setStatusMessage(message);
          return false;
        }

        setStatusMessage("Your post was removed from the Community.");
        toast.success("Your post was removed.");

        // Deleting the only post on a later page would strand the viewer there.
        if (posts.length === 1 && page > 1) setPage(page - 1);
        else await load(page);
        return true;
      } catch (err) {
        const parsed = toCommunityError(
          err,
          "Your post could not be deleted. Please try again."
        );
        if (parsed.code === REQUEST_CANCELLED) return false;

        let message = parsed.message;
        if (parsed.code === "MEDIA_DELETE_FAILED") {
          // 503: Cloudinary refused. The backend deliberately keeps the post
          // rather than orphaning the photograph, so the card must stay too.
          message =
            "The photo could not be removed right now, so your post was kept. Please try again in a few minutes.";
        } else if (parsed.code === "COMMUNITY_POST_NOT_FOUND") {
          message = "That post is no longer available.";
          await load(page);
        }

        setDeleteError({ postId, message });
        setStatusMessage(message);
        toast.error(message);
        return false;
      } finally {
        setDeletingId(null);
      }
    },
    [deletingId, load, page, posts.length]
  );

  return {
    posts,
    pagination,
    page,
    loading,
    error,
    deletingId,
    deleteError,
    statusMessage,
    clearDeleteError,
    goToPage,
    refresh,
    showLatest,
    removePost,
  };
};
