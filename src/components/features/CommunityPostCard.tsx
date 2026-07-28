"use client";

import React, { useState } from "react";
import { Trash2 } from "lucide-react";
import { Tag } from "@/components/ui/Tag";
import { DeletePostDialog } from "./DeletePostDialog";
import { OCCASION_LABELS } from "@/lib/community";
import { cn, formatDateSafe, getInitials } from "@/lib/utils";
import { sanitize } from "@/lib/sanitize";
import type { CommunityPost } from "@/types";

interface CommunityPostCardProps {
  post: CommunityPost;
  /** Resolves true only once the backend has confirmed the deletion. */
  onDelete: (postId: string) => Promise<boolean>;
  deleting?: boolean;
  /** Failure message for this post, if the last delete attempt failed. */
  deleteError?: string | null;
  onDismissDeleteError?: () => void;
}

const border = "0.5px solid #E5E3DC";

/**
 * One published OOTD.
 *
 * Everything rendered here comes from the Community DTO, which carries only the
 * photograph, a display name, an optional avatar, the date, an optional caption
 * and occasion, and a name/category/colour summary of the outfit. No email,
 * measurements, budget, preferences, roles, ids or Cloudinary public ids are
 * part of that payload, so none can be shown. There are no likes, comments or
 * view counts because the backend has no such concept.
 */
export const CommunityPostCard = ({
  post,
  onDelete,
  deleting = false,
  deleteError = null,
  onDismissDeleteError,
}: CommunityPostCardProps) => {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  // SECURITY: XSS sanitization on member-originated content. React escapes JSX
  // text already; this is the same defence-in-depth the rest of the app uses.
  // The caption is rendered as text - never as HTML.
  const displayName = sanitize(post.author.displayName);
  const caption = post.caption ? sanitize(post.caption) : null;
  const outfitName = post.outfit.name ? sanitize(post.outfit.name) : null;
  const publishedOn = formatDateSafe(post.createdAt);

  // The backend returns the stored dimensions, so the space is reserved before
  // the photograph loads and the feed does not jump. object-contain keeps the
  // real proportions, so a portrait photo is never cropped through a face.
  const aspectRatio =
    post.image.width > 0 && post.image.height > 0
      ? `${post.image.width} / ${post.image.height}`
      : "4 / 5";

  const deleteLabel = outfitName ?? "this outfit";

  const handleConfirmDelete = async () => {
    const deleted = await onDelete(post.id);
    // Only dismissed once the backend has confirmed; on failure the dialog
    // stays open showing why, and the card remains in the feed.
    if (deleted) setConfirmOpen(false);
  };

  const closeDialog = () => {
    setConfirmOpen(false);
    onDismissDeleteError?.();
  };

  return (
    <article
      className="bg-white rounded-xl overflow-hidden flex flex-col"
      style={{ border }}
    >
      <div className="relative w-full bg-ivory" style={{ aspectRatio }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- Cloudinary
            delivers the photograph; next/image would need a remote-pattern
            change in the shared next.config.mjs. */}
        <img
          src={post.image.url}
          alt={`OOTD shared by ${displayName}`}
          width={post.image.width || undefined}
          height={post.image.height || undefined}
          loading="lazy"
          className="h-full w-full object-contain"
        />

        {post.isOwner && (
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            disabled={deleting}
            aria-label={`Delete your post of ${deleteLabel}`}
            className="absolute top-3 right-3 h-11 w-11 rounded-full bg-white/95 flex items-center justify-center text-stone hover:text-ruby focus:outline-none focus-visible:ring-2 focus-visible:ring-ruby transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ border }}
          >
            {deleting ? (
              <span
                className="h-3.5 w-3.5 border-[1.5px] border-ruby border-t-transparent rounded-full animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : (
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      <div className="p-4 sm:p-5 flex flex-col gap-3 flex-1">
        <div className="flex items-center gap-2.5">
          {post.author.avatarUrl && !avatarFailed ? (
            /* eslint-disable-next-line @next/next/no-img-element -- remote
               member avatar, same reasoning as the photograph above. */
            <img
              src={post.author.avatarUrl}
              alt=""
              onError={() => setAvatarFailed(true)}
              className="h-8 w-8 rounded-full object-cover flex-shrink-0"
            />
          ) : (
            <span
              className="h-8 w-8 rounded-full bg-emerald text-white text-[11px] font-sans font-medium flex items-center justify-center flex-shrink-0"
              aria-hidden="true"
            >
              {getInitials(displayName)}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-sans font-medium text-obsidian break-words">
              {displayName}
              {post.isOwner && (
                <span className="ml-1.5 text-[11px] font-light text-stone">
                  (you)
                </span>
              )}
            </p>
            {publishedOn && (
              <time
                dateTime={post.createdAt}
                className="text-[11px] font-sans font-light text-stone"
              >
                {publishedOn}
              </time>
            )}
          </div>
          {post.occasion && (
            <Tag variant="occasion" className="flex-shrink-0">
              {OCCASION_LABELS[post.occasion]}
            </Tag>
          )}
        </div>

        {caption && (
          <p className="text-[13px] font-sans font-light text-obsidian leading-relaxed break-words whitespace-pre-line">
            {caption}
          </p>
        )}

        {deleteError && (
          <p
            role="alert"
            className="text-[12px] font-sans font-light text-ruby bg-ruby-light rounded-lg px-3 py-2 leading-relaxed"
          >
            {deleteError}
          </p>
        )}

        {(outfitName || post.outfit.items.length > 0) && (
          <div className="mt-auto pt-3" style={{ borderTop: border }}>
            {outfitName && (
              <p className="font-serif italic text-[16px] text-obsidian mb-2 break-words">
                {outfitName}
              </p>
            )}
            {post.outfit.items.length > 0 && (
              <ul className="flex flex-wrap gap-1.5">
                {post.outfit.items.map((item, index) => {
                  const itemName = item.name ? sanitize(item.name) : null;
                  const itemColour = item.color ? sanitize(item.color) : null;
                  return (
                    <li
                      key={`${post.id}-item-${index}`}
                      className={cn(
                        "px-2.5 py-[5px] rounded-full bg-parchment/60 text-stone break-words",
                        "text-[11px] font-sans font-light"
                      )}
                    >
                      {itemName ?? sanitize(item.category)}
                      {itemColour && (
                        <span className="text-stone/70"> &middot; {itemColour}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>

      <DeletePostDialog
        isOpen={confirmOpen}
        onClose={closeDialog}
        onConfirm={handleConfirmDelete}
        deleting={deleting}
        error={deleteError}
        postLabel={deleteLabel}
      />
    </article>
  );
};
