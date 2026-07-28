"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Camera, Heart } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PublishOotdModal } from "./PublishOotdModal";
import {
  fetchPublishableOutfits,
  toCommunityError,
  type PublishableOutfit,
} from "@/lib/community";
import type { Outfit } from "@/types";

interface ShareOotdButtonProps {
  /** The outfit currently on screen. Its id is the only one ever published. */
  outfit: Outfit;
  /** Live favourite state from the detail page, which may differ from the load. */
  isFavourite: boolean;
  /** The page's existing favourite action - no new outfit is ever created here. */
  onSaveOutfit: () => Promise<void> | void;
  saving?: boolean;
}

const border = "0.5px solid #E5E3DC";

/**
 * "Share OOTD" on a saved outfit's detail page.
 *
 * Publishing requires a *saved* outfit - favourited or worn. A freshly
 * generated suggestion the member has not kept is not one, even though it has a
 * database id, so the action is replaced with an honest explanation and the
 * page's real save action rather than being offered and then refused.
 *
 * Before the composer opens, the outfit is confirmed against the authoritative
 * saved-outfit lists, so the id sent to the Community API is one the backend
 * will accept. That same id is carried through to publication unchanged.
 */
export const ShareOotdButton = ({
  outfit,
  isFavourite,
  onSaveOutfit,
  saving = false,
}: ShareOotdButtonProps) => {
  const router = useRouter();
  const [composerOpen, setComposerOpen] = useState(false);
  const [lockedOutfit, setLockedOutfit] = useState<PublishableOutfit | null>(
    null
  );
  const [verifying, setVerifying] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  // The backend's own rule: an outfit is publishable when it has been
  // favourited or worn. Both flags come from the loaded outfit record.
  const looksSaved = isFavourite || outfit.isWorn === true;

  const handleShare = async () => {
    setVerifying(true);
    setProblem(null);
    try {
      // Authoritative check: /outfits/saved and /outfits/history are exactly
      // the set the Community API will accept.
      const publishable = await fetchPublishableOutfits();
      const match = publishable.find((entry) => entry.id === outfit.id);

      if (!match) {
        setProblem(
          "Save this outfit before sharing it with the Community."
        );
        return;
      }

      setLockedOutfit(match);
      setComposerOpen(true);
    } catch (err) {
      setProblem(
        toCommunityError(
          err,
          "We could not check this outfit. Please try again."
        ).message
      );
    } finally {
      setVerifying(false);
    }
  };

  if (!looksSaved) {
    return (
      <div
        className="rounded-lg bg-ivory/60 p-4"
        style={{ border }}
        data-testid="share-ootd-unavailable"
      >
        <p className="text-[13px] font-sans font-light text-obsidian leading-relaxed mb-3">
          Save this outfit before sharing it with the Community.
        </p>
        <Button
          type="button"
          variant="outlined"
          size="md"
          onClick={() => void onSaveOutfit()}
          loading={saving}
          icon={<Heart className="h-4 w-4" aria-hidden="true" />}
          fullWidth
        >
          Save outfit first
        </Button>
      </div>
    );
  }

  return (
    <>
      <Button
        type="button"
        variant="outlined"
        size="lg"
        onClick={() => void handleShare()}
        loading={verifying}
        disabled={verifying}
        icon={<Camera className="h-4 w-4" aria-hidden="true" />}
        className="w-full sm:w-auto"
      >
        Share OOTD
      </Button>

      <div aria-live="polite" aria-atomic="true">
        {problem && (
          <div
            role="alert"
            className="mt-3 flex gap-2.5 px-4 py-3 rounded-lg bg-ruby-light"
          >
            <AlertCircle
              className="h-4 w-4 text-ruby flex-shrink-0 mt-px"
              aria-hidden="true"
            />
            <div>
              <p className="text-[12px] font-sans font-light text-ruby leading-relaxed">
                {problem}
              </p>
              <button
                type="button"
                onClick={() => void onSaveOutfit()}
                className="mt-1.5 text-[12px] font-sans text-ruby underline underline-offset-2 hover:no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-ruby rounded"
              >
                Save this outfit
              </button>
            </div>
          </div>
        )}
      </div>

      {lockedOutfit && (
        <PublishOotdModal
          isOpen={composerOpen}
          outfit={lockedOutfit}
          onClose={() => setComposerOpen(false)}
          onPublished={() => {
            setComposerOpen(false);
            // The feed is re-read from the backend on arrival; nothing about
            // the new post is carried in navigation state.
            router.push("/community");
          }}
        />
      )}
    </>
  );
};
