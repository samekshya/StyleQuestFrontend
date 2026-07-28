"use client";

import React, { useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, RefreshCw, Trash2 } from "lucide-react";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGE_MB,
} from "@/lib/community";
import { validateCommunityImage } from "@/lib/validators";
import { cn } from "@/lib/utils";
import { sanitize } from "@/lib/sanitize";

interface PhotoPickerProps {
  file: File | null;
  onSelect: (file: File) => void;
  onRemove: () => void;
  disabled?: boolean;
  /** Message shown under the controls; may come from the browser or the API. */
  error?: string | null;
  /** Set when the error text lives elsewhere and must be announced with it. */
  errorId?: string;
  onValidationError: (message: string) => void;
}

const accept = ACCEPTED_IMAGE_TYPES.join(",");

const formatSize = (bytes: number): string => {
  const mb = bytes / (1024 * 1024);
  return mb >= 0.1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
};

/**
 * Chooses one real photograph from the camera or the device.
 *
 * Nothing is uploaded here and nothing is persisted: the file stays in memory
 * until the composer's Publish button sends it. The only side effect is a local
 * object URL for the preview, which this component owns and revokes whenever
 * the file changes, is removed, or the picker unmounts (which is what happens
 * when the composer closes or a publish succeeds and the form is reset).
 */
export const PhotoPicker = ({
  file,
  onSelect,
  onRemove,
  disabled = false,
  error,
  errorId,
  onValidationError,
}: PhotoPickerProps) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    // Runs on the next file, on removal, and on unmount - so no object URL
    // outlives the preview that used it.
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0] ?? null;
    // Cleared here so choosing the *same* file again still fires a change event.
    event.target.value = "";
    if (!chosen) return;

    // Cheap client-side gate: type and size only. The backend re-checks the
    // real type from the file's magic bytes and remains the authority.
    const problem = validateCommunityImage(chosen);
    if (problem) {
      onValidationError(problem);
      return;
    }
    onSelect(chosen);
  };

  const controlClass = cn(
    "flex-1 min-h-[44px] h-12 inline-flex items-center justify-center gap-2 rounded-lg bg-white",
    "text-[13px] font-sans font-medium tracking-[0.02em] text-obsidian cursor-pointer",
    "transition-colors hover:bg-parchment/40",
    "focus-within:outline-none focus-within:shadow-[0_0_0_3px_rgba(15,123,111,0.25)]",
    disabled && "opacity-40 cursor-not-allowed pointer-events-none"
  );

  const secondaryActionClass =
    "min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-sans text-stone hover:text-obsidian hover:bg-ivory focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald transition-colors disabled:opacity-40 disabled:cursor-not-allowed";

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-2.5">
        {/* Camera. `capture` asks a phone for the camera directly; a desktop
            browser ignores it and shows the normal file chooser. */}
        <label
          className={controlClass}
          style={{ border: "0.5px solid #E5E3DC" }}
        >
          <Camera className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
          Take Photo
          <input
            ref={cameraInputRef}
            type="file"
            accept={accept}
            capture="environment"
            onChange={handleChange}
            disabled={disabled}
            aria-describedby={
              errorId && error ? `photo-picker-hint ${errorId}` : "photo-picker-hint"
            }
            aria-invalid={error ? true : undefined}
            className="sr-only"
          />
        </label>

        <label
          className={controlClass}
          style={{ border: "0.5px solid #E5E3DC" }}
        >
          <ImagePlus className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
          Choose from Device
          <input
            ref={galleryInputRef}
            type="file"
            accept={accept}
            onChange={handleChange}
            disabled={disabled}
            aria-describedby={
              errorId && error ? `photo-picker-hint ${errorId}` : "photo-picker-hint"
            }
            aria-invalid={error ? true : undefined}
            className="sr-only"
          />
        </label>
      </div>

      <p
        id="photo-picker-hint"
        className="mt-2 text-[11px] font-sans font-light text-stone/80"
      >
        JPEG, PNG or WebP, up to {MAX_IMAGE_MB} MB. Your photo is only uploaded
        when you publish.
      </p>

      {previewUrl && file && (
        <div className="mt-3">
          <div
            className="rounded-xl overflow-hidden bg-ivory"
            style={{ border: "0.5px solid #E5E3DC" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- a local
                blob preview of the file in memory, never a remote asset. */}
            <img
              src={previewUrl}
              alt={`Preview of the photo you selected: ${sanitize(file.name)}`}
              className="w-full max-h-[320px] object-contain"
            />
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-1 justify-between">
            <p className="text-[11px] font-sans font-light text-stone/80 break-all min-w-0">
              {sanitize(file.name)} &middot; {formatSize(file.size)}
            </p>
            <div className="flex items-center gap-1 flex-shrink-0">
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                disabled={disabled}
                className={secondaryActionClass}
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Replace photo
              </button>
              <button
                type="button"
                onClick={onRemove}
                disabled={disabled}
                className={cn(secondaryActionClass, "hover:text-ruby")}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Remove photo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
