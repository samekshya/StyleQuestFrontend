// Runtime validation for everything /api/community returns.
//
// The types in @/types describe what the contract promises; these schemas check
// that the response in hand actually matches before any of it reaches the UI. A
// feed that cannot be read is reported as an error, never as an empty feed, so
// the Community screens can never invent or silently swallow content.
//
// Unknown keys are stripped rather than rejected, so the backend can add fields
// without breaking this client.
import { z } from "zod";
import { COMMUNITY_OCCASIONS } from "@/types";
import type {
  CommunityDeleteResponse,
  CommunityFeedResponse,
  CommunityPost,
  CommunityPublishResponse,
} from "@/types";
import {
  INVALID_SERVER_RESPONSE,
  clientApiError,
  type ParsedApiError,
} from "./apiError";

export type CommunityParseResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ParsedApiError };

// SECURITY: an image url is fed straight to <img src>. Only real http(s) URLs
// are accepted, so a "javascript:" or "data:" value can never be rendered.
const httpUrlSchema = z.url().refine((value) => {
  try {
    const protocol = new URL(value).protocol;
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
}, "Expected an http(s) URL");

// Display-only field: an occasion the backend adds later degrades to null (the
// card simply omits the tag) instead of blanking the whole feed.
const occasionSchema = z
  .enum(COMMUNITY_OCCASIONS)
  .nullish()
  .transform((value) => value ?? null)
  .catch(null);

// A snapshot item only has to carry a category. Missing name/colour become null
// so the summary can omit them rather than printing an empty fragment.
const nullableText = z
  .string()
  .nullish()
  .transform((value) => {
    const trimmed = value?.trim();
    return trimmed ? trimmed : null;
  });

const postItemSchema = z.object({
  name: nullableText,
  category: z.string(),
  color: nullableText,
});

export const communityPostSchema = z.object({
  id: z.string().min(1),
  image: z.object({
    url: httpUrlSchema,
    width: z.number().int().positive(),
    height: z.number().int().positive(),
  }),
  // Kept verbatim (not trimmed) so the member's own line breaks survive.
  caption: z
    .string()
    .nullish()
    .transform((value) => value ?? null),
  occasion: occasionSchema,
  // Deliberately only checked as a string: an unexpected date format is a
  // formatting problem for one card, not a reason to reject the whole feed.
  // CommunityPostCard renders an unparseable value as no date at all.
  createdAt: z.string(),
  author: z.object({
    displayName: z.string().min(1),
    // An avatar is decoration: anything that is not a usable http(s) URL
    // degrades to initials rather than discarding the whole post.
    avatarUrl: httpUrlSchema
      .nullish()
      .transform((value) => value ?? null)
      .catch(null),
  }),
  outfit: z.object({
    name: nullableText,
    items: z.array(postItemSchema),
  }),
  isOwner: z.boolean(),
}) satisfies z.ZodType<CommunityPost>;

export const communityPaginationSchema = z.object({
  page: z.number().int().nonnegative(),
  limit: z.number().int().nonnegative(),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
  hasNextPage: z.boolean(),
});

export const communityFeedResponseSchema = z.object({
  posts: z.array(communityPostSchema),
  pagination: communityPaginationSchema,
}) satisfies z.ZodType<CommunityFeedResponse>;

export const communityPublishResponseSchema = z.object({
  post: communityPostSchema,
  alreadyPublished: z.boolean(),
}) satisfies z.ZodType<CommunityPublishResponse>;

export const communityDeleteResponseSchema = z.object({
  success: z.boolean(),
  id: z.string().min(1),
}) satisfies z.ZodType<CommunityDeleteResponse>;

// Kept out of the user-facing message; the shape mismatch is a developer
// problem, and the user is only told the screen could not be read.
const logShapeMismatch = (label: string, error: z.ZodError): void => {
  if (process.env.NODE_ENV === "production") return;
  console.warn(`[community] unexpected ${label} response shape`, error.issues);
};

const safeParse = <T>(
  schema: z.ZodType<T>,
  payload: unknown,
  label: string,
  message: string
): CommunityParseResult<T> => {
  const result = schema.safeParse(payload);
  if (result.success) return { ok: true, data: result.data };

  logShapeMismatch(label, result.error);
  return {
    ok: false,
    error: clientApiError(INVALID_SERVER_RESPONSE, message),
  };
};

export const parseCommunityFeedResponse = (
  payload: unknown
): CommunityParseResult<CommunityFeedResponse> =>
  safeParse(
    communityFeedResponseSchema,
    payload,
    "feed",
    "The Community feed could not be read. Please try again."
  );

export const parseCommunityPublishResponse = (
  payload: unknown
): CommunityParseResult<CommunityPublishResponse> =>
  safeParse(
    communityPublishResponseSchema,
    payload,
    "publish",
    "Your post was sent but the response could not be read. Refresh the feed to check."
  );

export const parseCommunityDeleteResponse = (
  payload: unknown
): CommunityParseResult<CommunityDeleteResponse> =>
  safeParse(
    communityDeleteResponseSchema,
    payload,
    "delete",
    "The delete response could not be read. Refresh the feed to check."
  );
