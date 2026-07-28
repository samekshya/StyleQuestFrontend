"use client";

import React, { useState } from "react";
import { Camera } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { CommunityFeed } from "@/components/features/CommunityFeed";
import { PublishOotdModal } from "@/components/features/PublishOotdModal";
import { useCommunityFeed } from "@/hooks/useCommunityFeed";

/**
 * StyleQuest Community.
 *
 * Everything on this screen comes from GET /api/community/posts, read fresh on
 * every visit and on every refresh - nothing is carried in navigation state and
 * nothing is stored locally. There are no likes, comments, follows or
 * statistics: the feature is intentionally small, and nothing is displayed that
 * the backend does not return.
 */
export default function CommunityPage() {
  const {
    posts,
    pagination,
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
  } = useCommunityFeed();

  const [publishOpen, setPublishOpen] = useState(false);
  const [publishStatus, setPublishStatus] = useState<string | null>(null);

  const handlePageChange = (nextPage: number) => {
    goToPage(nextPage);
    if (typeof window === "undefined") return;
    const reduceMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <div>
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-serif italic text-[28px] sm:text-[36px] text-obsidian leading-none mb-2">
            StyleQuest Community
          </h1>
          <p className="text-[13px] font-sans font-light text-stone max-w-[52ch]">
            Members share real photographs of outfits they have actually saved
            and worn. Every post here is someone&apos;s own OOTD.
            {pagination && pagination.total > 0 && (
              <span>
                {" "}
                {pagination.total} {pagination.total === 1 ? "post" : "posts"}.
              </span>
            )}
          </p>
        </div>

        <Button
          onClick={() => setPublishOpen(true)}
          size="lg"
          icon={<Camera className="h-4 w-4" aria-hidden="true" />}
          className="w-full sm:w-auto flex-shrink-0"
        >
          Share OOTD
        </Button>
      </div>

      {/* Publication and deletion outcomes, announced to screen readers. */}
      <p aria-live="polite" aria-atomic="true" className="sr-only">
        {publishStatus ?? statusMessage ?? ""}
      </p>

      <CommunityFeed
        posts={posts}
        pagination={pagination}
        loading={loading}
        error={error}
        deletingId={deletingId}
        deleteError={deleteError}
        onRetry={refresh}
        onDelete={removePost}
        onDismissDeleteError={clearDeleteError}
        onPageChange={handlePageChange}
      />

      <PublishOotdModal
        isOpen={publishOpen}
        onClose={() => setPublishOpen(false)}
        onPublished={(result) => {
          setPublishOpen(false);
          setPublishStatus(
            result.alreadyPublished
              ? "This photo was already published to the Community."
              : "Your OOTD was published to the Community."
          );
          // Re-read page 1 from the backend so the newly persisted post is
          // shown by the server, not inserted optimistically by the client.
          showLatest();
        }}
      />
    </div>
  );
}
