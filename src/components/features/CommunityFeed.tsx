"use client";

import React from "react";
import Link from "next/link";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { CommunityPostSkeleton } from "@/components/ui/Skeleton";
import { CommunityPostCard } from "./CommunityPostCard";
import { CommunityPagination } from "./CommunityPagination";
import type { ParsedApiError } from "@/lib/apiError";
import type { CommunityPagination as CommunityPaginationData, CommunityPost } from "@/types";

interface CommunityFeedProps {
  posts: CommunityPost[];
  pagination: CommunityPaginationData | null;
  loading: boolean;
  error: ParsedApiError | null;
  deletingId: string | null;
  deleteError: { postId: string; message: string } | null;
  onRetry: () => void;
  onDelete: (postId: string) => Promise<boolean>;
  onDismissDeleteError: () => void;
  onPageChange: (page: number) => void;
}

const SKELETON_COUNT = 6;

const gridClass = "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5";

/**
 * The feed has three distinct outcomes and never blends them: a failure is an
 * error panel, an empty feed is an empty state, and posts are posts. Nothing is
 * substituted when a request fails.
 */
export const CommunityFeed = ({
  posts,
  pagination,
  loading,
  error,
  deletingId,
  deleteError,
  onRetry,
  onDelete,
  onDismissDeleteError,
  onPageChange,
}: CommunityFeedProps) => {
  if (loading) {
    return (
      <div className={gridClass} aria-busy="true" aria-live="polite">
        <span className="sr-only">Loading the Community feed</span>
        {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
          <CommunityPostSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (error) {
    // COMMUNITY_FEED_FAILED is the backend saying the query failed. It is
    // reported as a failure here, exactly as the contract requires - never as
    // an empty feed. Retry is always offered; the raw code is only shown for
    // failures whose message alone will not tell support what happened.
    const isTransient =
      error.code === "COMMUNITY_FEED_FAILED" ||
      error.code === "NETWORK_ERROR" ||
      error.code === "TIMEOUT_ERROR";

    return (
      <div
        role="alert"
        className="bg-white rounded-xl px-6 py-12 text-center"
        style={{ border: "0.5px solid #E5E3DC" }}
      >
        <AlertCircle
          className="h-6 w-6 text-ruby mx-auto mb-3"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <p className="font-serif italic text-[22px] text-obsidian mb-2">
          The Community feed could not be loaded
        </p>
        <p className="text-[13px] font-sans font-light text-stone max-w-[420px] mx-auto mb-6">
          {error.message}
        </p>
        <Button
          variant="outlined"
          onClick={onRetry}
          icon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          Try again
        </Button>
        {!isTransient && (
          <p className="mt-3 text-[11px] font-sans font-light text-stone/80">
            Error code: {error.code}
          </p>
        )}
      </div>
    );
  }

  if (posts.length === 0) {
    // Reached only when the backend genuinely returned zero posts. A failed
    // request never lands here - it is handled by the error branch above.
    return (
      <div
        className="bg-white rounded-xl px-6 py-16 text-center"
        style={{ border: "0.5px solid #E5E3DC" }}
      >
        <p className="font-serif italic text-[24px] text-obsidian mb-2">
          No OOTD posts yet.
        </p>
        <p className="text-[13px] font-sans font-light text-stone max-w-[420px] mx-auto mb-6">
          Be the first to share a saved outfit with the StyleQuest Community.
        </p>
        <Link href="/saved-outfits">
          <Button>Go to your saved outfits</Button>
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className={gridClass}>
        {posts.map((post) => (
          <CommunityPostCard
            key={post.id}
            post={post}
            onDelete={onDelete}
            deleting={deletingId === post.id}
            deleteError={
              deleteError?.postId === post.id ? deleteError.message : null
            }
            onDismissDeleteError={onDismissDeleteError}
          />
        ))}
      </div>

      {pagination && (
        <CommunityPagination
          pagination={pagination}
          onPageChange={onPageChange}
          disabled={deletingId !== null}
        />
      )}
    </>
  );
};
