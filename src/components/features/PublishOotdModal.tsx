"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, Check, Shirt, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PhotoPicker } from "./PhotoPicker";
import { useCommunityPublish } from "@/hooks/useCommunityPublish";
import { usePublishableOutfits } from "@/hooks/usePublishableOutfits";
import { useDialogA11y } from "@/hooks/useDialogA11y";
import {
  CAPTION_MAX_LENGTH,
  COMMUNITY_OCCASION_OPTIONS,
  type PublishableOutfit,
} from "@/lib/community";
import { cn } from "@/lib/utils";
import { sanitize } from "@/lib/sanitize";
import type { CommunityOccasion, CommunityPublishResponse } from "@/types";

interface PublishOotdModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Called after the backend confirms the post is persisted. */
  onPublished: (result: CommunityPublishResponse) => void;
  /**
   * The outfit being shared, when the composer was opened from a specific saved
   * outfit. Its id is used verbatim - the composer never substitutes another.
   * Omit it to let the member pick from their saved outfits instead.
   */
  outfit?: PublishableOutfit;
}

const border = "0.5px solid #E5E3DC";

/** The wording the member must agree to. Kept verbatim; it is a consent record. */
const CONSENT_TEXT =
  "I understand that my photo, display name, caption and outfit summary will be visible to logged-in StyleQuest Community members.";

/**
 * Composes one OOTD post: a real photograph of a saved outfit, an optional
 * caption and occasion, and an explicit consent.
 *
 * Nothing is uploaded until Publish is pressed, and nothing is treated as
 * published until the backend confirms it - there is no optimistic post.
 */
export const PublishOotdModal = ({
  isOpen,
  onClose,
  onPublished,
  outfit,
}: PublishOotdModalProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [outfitId, setOutfitId] = useState("");
  const [caption, setCaption] = useState("");
  const [occasion, setOccasion] = useState<CommunityOccasion | "">("");
  const [consent, setConsent] = useState(false);

  const locked = Boolean(outfit);

  // Only loaded when the member has to choose; a locked outfit was already
  // verified as publishable by the screen that opened this composer.
  const {
    outfits,
    loading: outfitsLoading,
    error: outfitsError,
    reload: reloadOutfits,
  } = usePublishableOutfits(isOpen && !locked);

  const {
    publish,
    publishing,
    fieldErrors,
    formError,
    resetAttempt,
    clearFieldError,
  } = useCommunityPublish();

  const { dialogRef, requestClose, onKeyDown } = useDialogA11y({
    isOpen,
    onRequestClose: onClose,
    lockClose: publishing, // never abandon an upload half-way
  });

  const resetForm = useCallback(() => {
    setFile(null);
    setFileError(null);
    setOutfitId(outfit?.id ?? "");
    setCaption("");
    setOccasion(outfit?.occasion ?? "");
    setConsent(false);
    resetAttempt();
  }, [outfit?.id, outfit?.occasion, resetAttempt]);

  // A fresh composer every time it opens. Clearing `file` here also revokes the
  // previous preview URL, because PhotoPicker owns that lifecycle.
  useEffect(() => {
    if (!isOpen) return;
    resetForm();
    // resetForm is stable per outfit; re-running on it would wipe the form
    // mid-edit if a parent re-rendered.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // A different photo or outfit is a different post, so the idempotency key
  // must not be carried over from the previous attempt. Retrying the *same*
  // attempt keeps it, which is what makes a retry idempotent.
  const startNewAttempt = useCallback(() => {
    resetAttempt();
  }, [resetAttempt]);

  const handleSelectFile = useCallback(
    (chosen: File) => {
      setFile(chosen);
      setFileError(null);
      clearFieldError("image");
      startNewAttempt();
    },
    [clearFieldError, startNewAttempt]
  );

  const handleRemoveFile = useCallback(() => {
    setFile(null);
    setFileError(null);
    startNewAttempt();
  }, [startNewAttempt]);

  const handleOutfitChange = (value: string) => {
    setOutfitId(value);
    clearFieldError("outfitId");
    startNewAttempt();

    // Pre-select the outfit's own occasion; the member can still change it and
    // the backend re-derives it when left on "Match the outfit".
    const selected = outfits.find((item) => item.id === value);
    setOccasion(selected?.occasion ?? "");
  };

  const selectedOutfit = useMemo(
    () => outfit ?? outfits.find((item) => item.id === outfitId) ?? null,
    [outfit, outfits, outfitId]
  );

  const captionTooLong = caption.length > CAPTION_MAX_LENGTH;
  const canPublish =
    Boolean(file) &&
    Boolean(outfitId) &&
    consent &&
    !captionTooLong &&
    !publishing;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!canPublish) return; // also guards a double submit via Enter
    const result = await publish({
      outfitId,
      image: file,
      caption,
      occasion,
      consentToShare: consent,
    });
    if (result) {
      // Clearing the file revokes the preview URL before the composer closes.
      setFile(null);
      onPublished(result);
    }
  };

  if (!isOpen) return null;

  const captionRemaining = CAPTION_MAX_LENGTH - caption.length;
  const imageError = fieldErrors.image ?? fileError;
  const fieldClass =
    "w-full h-12 bg-white rounded-lg text-[13px] font-sans font-light text-obsidian px-3.5 focus:outline-none focus:shadow-[0_0_0_3px_rgba(15,123,111,0.15)] transition-all";
  const errorTextClass = "mt-1.5 text-[11px] font-sans text-ruby";
  const legendClass =
    "block text-[11px] font-sans text-stone tracking-[0.08em] uppercase mb-2";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      onKeyDown={onKeyDown}
    >
      <div
        className="absolute inset-0 bg-obsidian/40 backdrop-blur-[2px]"
        onClick={requestClose}
        aria-hidden="true"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="publish-ootd-title"
        tabIndex={-1}
        className="relative bg-white w-full sm:max-w-[560px] max-h-[92vh] sm:max-h-[88vh] rounded-t-xl sm:rounded-xl overflow-y-auto focus:outline-none"
        style={{ border }}
      >
        <div
          className="sticky top-0 bg-white flex items-start justify-between gap-4 px-5 sm:px-6 py-4 z-10"
          style={{ borderBottom: border }}
        >
          <div className="min-w-0">
            <h2
              id="publish-ootd-title"
              className="font-serif italic text-[22px] text-obsidian leading-none"
            >
              Share OOTD
            </h2>
            <p className="mt-1.5 text-[12px] font-sans font-light text-stone">
              Publish a real photo of an outfit you have saved or worn.
            </p>
          </div>
          <button
            type="button"
            onClick={requestClose}
            disabled={publishing}
            aria-label="Close without publishing"
            className="p-2.5 -m-1 rounded-lg text-stone hover:bg-ivory focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald transition-colors disabled:opacity-40"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-5 sm:px-6 py-5 space-y-5">
          {/* Validation and server errors ------------------------------- */}
          <div aria-live="polite" aria-atomic="true">
            {formError && (
              <div
                role="alert"
                className="flex gap-2.5 px-4 py-3 rounded-lg bg-ruby-light"
              >
                <AlertCircle
                  className="h-4 w-4 text-ruby flex-shrink-0 mt-px"
                  aria-hidden="true"
                />
                <p className="text-[12px] font-sans font-light text-ruby leading-relaxed">
                  {formError}
                </p>
              </div>
            )}
            {publishing && (
              <p className="text-[12px] font-sans font-light text-stone">
                Uploading your photo and publishing your post...
              </p>
            )}
          </div>

          {/* Outfit ---------------------------------------------------- */}
          <div>
            {locked ? (
              <>
                <p className={legendClass}>Sharing this saved outfit</p>
                <div
                  className="flex items-center gap-3 p-3.5 rounded-lg bg-ivory/60"
                  style={{ border }}
                >
                  <span
                    className="h-10 w-10 rounded-md bg-white flex items-center justify-center flex-shrink-0"
                    style={{ border }}
                    aria-hidden="true"
                  >
                    <Shirt className="h-4 w-4 text-stone" strokeWidth={1.5} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] font-sans font-medium text-obsidian break-words">
                      {sanitize(selectedOutfit?.name ?? "")}
                    </p>
                    <p className="text-[11px] font-sans font-light text-stone">
                      {selectedOutfit && selectedOutfit.itemCount > 0
                        ? `${selectedOutfit.itemCount} ${
                            selectedOutfit.itemCount === 1 ? "item" : "items"
                          } · `
                        : ""}
                      {selectedOutfit?.source === "worn"
                        ? "Worn"
                        : selectedOutfit?.source === "both"
                          ? "Saved and worn"
                          : "Saved"}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <>
                <label htmlFor="publish-outfit" className={legendClass}>
                  Saved outfit
                </label>

                {outfitsError ? (
                  <div
                    className="rounded-lg bg-ruby-light px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                    role="alert"
                  >
                    <p className="text-[12px] font-sans font-light text-ruby">
                      {outfitsError.message}
                    </p>
                    <Button
                      type="button"
                      variant="outlined"
                      size="sm"
                      onClick={() => void reloadOutfits()}
                    >
                      Retry
                    </Button>
                  </div>
                ) : (
                  <>
                    <select
                      id="publish-outfit"
                      value={outfitId}
                      onChange={(event) =>
                        handleOutfitChange(event.target.value)
                      }
                      disabled={publishing || outfitsLoading}
                      aria-invalid={fieldErrors.outfitId ? true : undefined}
                      aria-describedby={cn(
                        "publish-outfit-hint",
                        fieldErrors.outfitId && "publish-outfit-error"
                      )}
                      className={cn(fieldClass, "appearance-none cursor-pointer")}
                      style={{
                        border: fieldErrors.outfitId
                          ? "1px solid #C4314B"
                          : border,
                      }}
                    >
                      <option value="">
                        {outfitsLoading
                          ? "Loading your outfits..."
                          : outfits.length === 0
                            ? "No saved or worn outfits yet"
                            : "Choose a saved outfit"}
                      </option>
                      {outfits.map((option) => (
                        <option key={option.id} value={option.id}>
                          {option.name}
                          {option.itemCount > 0
                            ? ` (${option.itemCount} items)`
                            : ""}
                        </option>
                      ))}
                    </select>
                    <p
                      id="publish-outfit-hint"
                      className="mt-1.5 text-[11px] font-sans font-light text-stone/80"
                    >
                      {outfits.length === 0 && !outfitsLoading
                        ? "Save this outfit before sharing it with the Community - favourite or wear an outfit first."
                        : "Only outfits you have favourited or worn can be published."}
                    </p>
                  </>
                )}
                {fieldErrors.outfitId && (
                  <p
                    id="publish-outfit-error"
                    className={errorTextClass}
                    role="alert"
                  >
                    {fieldErrors.outfitId}
                  </p>
                )}
              </>
            )}
          </div>

          {/* Photograph ------------------------------------------------ */}
          <div>
            <p className={legendClass}>Photo</p>
            <PhotoPicker
              file={file}
              onSelect={handleSelectFile}
              onRemove={handleRemoveFile}
              onValidationError={setFileError}
              disabled={publishing}
              error={imageError}
              errorId="publish-photo-error"
            />
            {imageError && (
              <p id="publish-photo-error" className={errorTextClass} role="alert">
                {imageError}
              </p>
            )}
          </div>

          {/* Caption --------------------------------------------------- */}
          <div>
            <label htmlFor="publish-caption" className={legendClass}>
              Caption{" "}
              <span className="normal-case tracking-normal">(optional)</span>
            </label>
            <textarea
              id="publish-caption"
              value={caption}
              onChange={(event) => {
                setCaption(event.target.value.slice(0, CAPTION_MAX_LENGTH));
                clearFieldError("caption");
              }}
              disabled={publishing}
              rows={3}
              maxLength={CAPTION_MAX_LENGTH}
              placeholder="Say something about this outfit"
              aria-invalid={fieldErrors.caption ? true : undefined}
              aria-describedby={cn(
                "publish-caption-count",
                fieldErrors.caption && "publish-caption-error"
              )}
              className="w-full bg-white rounded-lg text-[13px] font-sans font-light text-obsidian p-3.5 placeholder:text-stone/50 focus:outline-none focus:shadow-[0_0_0_3px_rgba(15,123,111,0.15)] transition-all resize-y"
              style={{
                border: fieldErrors.caption ? "1px solid #C4314B" : border,
              }}
            />
            <p
              id="publish-caption-count"
              className="mt-1.5 text-[11px] font-sans font-light text-stone/80"
            >
              {caption.length} of {CAPTION_MAX_LENGTH} characters used
              {captionRemaining <= 20 && captionRemaining >= 0
                ? ` (${captionRemaining} remaining)`
                : ""}
            </p>
            {fieldErrors.caption && (
              <p
                id="publish-caption-error"
                className={errorTextClass}
                role="alert"
              >
                {fieldErrors.caption}
              </p>
            )}
          </div>

          {/* Occasion -------------------------------------------------- */}
          <div>
            <label htmlFor="publish-occasion" className={legendClass}>
              Occasion{" "}
              <span className="normal-case tracking-normal">(optional)</span>
            </label>
            <select
              id="publish-occasion"
              value={occasion}
              onChange={(event) => {
                setOccasion(event.target.value as CommunityOccasion | "");
                clearFieldError("occasion");
              }}
              disabled={publishing}
              aria-invalid={fieldErrors.occasion ? true : undefined}
              aria-describedby={
                fieldErrors.occasion ? "publish-occasion-error" : undefined
              }
              className={cn(fieldClass, "appearance-none cursor-pointer")}
              style={{
                border: fieldErrors.occasion ? "1px solid #C4314B" : border,
              }}
            >
              <option value="">Match the outfit</option>
              {COMMUNITY_OCCASION_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {fieldErrors.occasion && (
              <p
                id="publish-occasion-error"
                className={errorTextClass}
                role="alert"
              >
                {fieldErrors.occasion}
              </p>
            )}
          </div>

          {/* Visibility and consent ------------------------------------ */}
          <div>
            <p className={legendClass}>Community visibility</p>
            <p
              id="publish-visibility"
              className="text-[12px] font-sans font-light text-stone leading-relaxed mb-2.5"
            >
              Your post is visible to signed-in StyleQuest members only. It is
              not public, not indexed by search engines, and never shared
              outside the Community. You can delete it at any time.
            </p>
            <label
              className="flex items-start gap-3 p-4 rounded-lg cursor-pointer bg-ivory/60 hover:bg-ivory transition-colors focus-within:shadow-[0_0_0_3px_rgba(15,123,111,0.25)]"
              style={{
                border: fieldErrors.consentToShare
                  ? "1px solid #C4314B"
                  : border,
              }}
            >
              <input
                type="checkbox"
                checked={consent}
                onChange={(event) => {
                  setConsent(event.target.checked);
                  clearFieldError("consentToShare");
                }}
                disabled={publishing}
                required
                aria-invalid={fieldErrors.consentToShare ? true : undefined}
                aria-describedby={cn(
                  "publish-visibility",
                  fieldErrors.consentToShare && "publish-consent-error"
                )}
                className="sr-only peer"
              />
              <span
                className={cn(
                  "w-4 h-4 rounded flex items-center justify-center flex-shrink-0 mt-px transition-colors",
                  consent ? "bg-emerald" : "bg-white"
                )}
                style={{ border: consent ? "none" : "1px solid #E5E3DC" }}
                aria-hidden="true"
              >
                {consent && (
                  <Check className="h-3 w-3 text-white" strokeWidth={3} />
                )}
              </span>
              <span className="text-[12px] font-sans font-light text-obsidian leading-relaxed">
                {CONSENT_TEXT}
              </span>
            </label>
            {fieldErrors.consentToShare && (
              <p
                id="publish-consent-error"
                className={errorTextClass}
                role="alert"
              >
                {fieldErrors.consentToShare}
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-1">
            <Button
              type="button"
              variant="outlined"
              size="lg"
              onClick={requestClose}
              disabled={publishing}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="lg"
              loading={publishing}
              disabled={!canPublish}
            >
              {publishing ? "Publishing..." : "Publish to Community"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
