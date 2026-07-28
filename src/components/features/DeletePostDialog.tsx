"use client";

import React from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useDialogA11y } from "@/hooks/useDialogA11y";

interface DeletePostDialogProps {
  isOpen: boolean;
  onClose: () => void;
  /** Runs the DELETE. The dialog stays open until it resolves. */
  onConfirm: () => void;
  deleting: boolean;
  /** Backend failure for this post; the dialog stays open so it can be retried. */
  error?: string | null;
  /** Names the post being deleted, e.g. the outfit name. */
  postLabel: string;
}

/**
 * Confirms deletion of one Community post.
 *
 * The dialog does not close itself on confirm: the card is only removed once
 * the backend has actually deleted the post, so this stays open while the
 * request runs and shows the failure if it does not succeed.
 */
export const DeletePostDialog = ({
  isOpen,
  onClose,
  onConfirm,
  deleting,
  error,
  postLabel,
}: DeletePostDialogProps) => {
  const { dialogRef, requestClose, onKeyDown } = useDialogA11y({
    isOpen,
    onRequestClose: onClose,
    lockClose: deleting,
  });

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      onKeyDown={onKeyDown}
    >
      <div
        className="absolute inset-0 bg-obsidian/60"
        onClick={requestClose}
        aria-hidden="true"
      />

      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-post-title"
        aria-describedby="delete-post-description"
        tabIndex={-1}
        className="relative bg-white rounded-xl w-full max-w-[400px] p-6 focus:outline-none"
        style={{ border: "0.5px solid #E5E3DC" }}
      >
        <h3
          id="delete-post-title"
          className="font-serif italic text-[22px] text-obsidian mb-2"
        >
          Delete this post?
        </h3>
        <p
          id="delete-post-description"
          className="text-[13px] font-sans font-light text-stone leading-relaxed mb-4 break-words"
        >
          Your Community post of <strong className="font-medium">{postLabel}</strong>{" "}
          and the photograph you uploaded will both be removed. This cannot be
          undone.
        </p>

        {error && (
          <div
            role="alert"
            className="flex gap-2.5 px-4 py-3 rounded-lg bg-ruby-light mb-4"
          >
            <AlertCircle
              className="h-4 w-4 text-ruby flex-shrink-0 mt-px"
              aria-hidden="true"
            />
            <p className="text-[12px] font-sans font-light text-ruby leading-relaxed">
              {error}
            </p>
          </div>
        )}

        <div className="flex flex-col-reverse sm:flex-row gap-3">
          <Button
            variant="outlined"
            onClick={onClose}
            disabled={deleting}
            fullWidth
            size="lg"
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={onConfirm}
            loading={deleting}
            disabled={deleting}
            fullWidth
            size="lg"
          >
            {deleting ? "Deleting..." : error ? "Try again" : "Delete post"}
          </Button>
        </div>
      </div>
    </div>
  );
};
