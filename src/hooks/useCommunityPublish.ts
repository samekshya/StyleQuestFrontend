"use client";

import { useCallback, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  newClientRequestId,
  publishCommunityPost,
  toCommunityError,
} from "@/lib/community";
import { REQUEST_CANCELLED, type ApiErrorFields } from "@/lib/apiError";
import {
  communityPublishSchema,
  validateCommunityImage,
} from "@/lib/validators";
import type { CommunityOccasion, CommunityPublishResponse } from "@/types";

export interface CommunityPublishValues {
  outfitId: string;
  image: File | null;
  caption: string;
  occasion: CommunityOccasion | "";
  consentToShare: boolean;
}

/** Turns a Community error code into wording that fits the publish flow. */
const publishErrorMessage = (code: string, message: string): string => {
  switch (code) {
    case "OUTFIT_NOT_FOUND":
      return "That outfit is no longer available to publish. Choose another saved outfit.";
    case "RATE_LIMIT_EXCEEDED":
      return "You have published a lot recently. Please try again later.";
    case "MEDIA_UPLOAD_FAILED":
      return "The photo service is unavailable, so nothing was published. Try again shortly.";
    case "AUTHENTICATION_REQUIRED":
      return "Your session has expired. Sign in again to publish.";
    case "CSRF_TOKEN_INVALID":
      return "Your session could not be verified. Refresh the page and try again.";
    default:
      // Everything else already carries a user-readable backend message.
      return message;
  }
};

/**
 * Publishing, with the contract's idempotency rule honoured.
 *
 * One clientRequestId identifies one publish *attempt*. It is minted on the
 * first send and kept while that attempt keeps failing, so pressing "Publish"
 * again after a timeout replays the attempt instead of creating a second post -
 * the backend answers with the original and alreadyPublished: true. Changing
 * the photo or the outfit starts a new attempt, so resetAttempt() must be
 * called then.
 */
export const useCommunityPublish = () => {
  const [publishing, setPublishing] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<ApiErrorFields>({});
  const [formError, setFormError] = useState<string | null>(null);
  const requestIdRef = useRef<string | null>(null);
  // A ref, not the `publishing` state: two clicks in the same tick would both
  // read the pre-render value of the state and both send a request.
  const inFlightRef = useRef(false);

  const resetAttempt = useCallback(() => {
    requestIdRef.current = null;
    setFieldErrors({});
    setFormError(null);
  }, []);

  const clearFieldError = useCallback((field: string) => {
    setFieldErrors((current) => {
      if (!(field in current)) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }, []);

  const publish = useCallback(
    async (
      values: CommunityPublishValues
    ): Promise<CommunityPublishResponse | null> => {
      if (inFlightRef.current) return null;

      // SECURITY / UX: validate before spending a 5 MB upload on a request the
      // backend would refuse. The backend re-checks everything regardless.
      const errors: ApiErrorFields = {};

      const imageError = validateCommunityImage(values.image);
      if (imageError) errors.image = imageError;

      const parsed = communityPublishSchema.safeParse({
        outfitId: values.outfitId,
        caption: values.caption.trim() || undefined,
        occasion: values.occasion || undefined,
        consentToShare: values.consentToShare,
      });
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          const key = String(issue.path[0] ?? "form");
          if (!errors[key]) errors[key] = issue.message;
        }
      }

      if (Object.keys(errors).length > 0 || !values.image) {
        setFieldErrors(errors);
        setFormError("Please check the highlighted fields.");
        return null;
      }

      // Minted once per attempt and kept across retries of that attempt, so a
      // replay returns the original post instead of creating a duplicate.
      if (!requestIdRef.current) requestIdRef.current = newClientRequestId();

      inFlightRef.current = true;
      setPublishing(true);
      setFieldErrors({});
      setFormError(null);
      try {
        const result = await publishCommunityPost({
          outfitId: values.outfitId,
          image: values.image,
          caption: values.caption.trim() || undefined,
          occasion: values.occasion || undefined,
          clientRequestId: requestIdRef.current,
          consentToShare: true,
        });

        // The attempt is finished; the next publish is a new one.
        requestIdRef.current = null;
        toast.success(
          result.alreadyPublished
            ? "This photo was already published to the Community."
            : "Published to the Community."
        );
        return result;
      } catch (err) {
        const parsedError = toCommunityError(
          err,
          "Your post could not be published. Please try again."
        );
        if (parsedError.code === REQUEST_CANCELLED) return null;

        // requestIdRef is deliberately kept: retrying this attempt must not
        // create a duplicate post.
        const message = publishErrorMessage(
          parsedError.code,
          parsedError.message
        );
        setFieldErrors(parsedError.fields);
        setFormError(message);
        toast.error(message);
        return null;
      } finally {
        inFlightRef.current = false;
        setPublishing(false);
      }
    },
    []
  );

  return {
    publish,
    publishing,
    fieldErrors,
    formError,
    resetAttempt,
    clearFieldError,
  };
};
