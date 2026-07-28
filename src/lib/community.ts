// OOTD Community API client.
//
// Every call goes through the shared Axios instance (src/lib/api.ts), so the
// HttpOnly session cookie and the X-CSRF-Token header are attached by the
// existing interceptors - this module adds no auth logic of its own.
//
// Responses are validated by src/lib/communitySchemas.ts before they are
// returned, so nothing reaches a screen that the backend did not actually send.
// There is no local cache, no seeded content and no fallback data anywhere here:
// if a request fails, it throws, and the UI shows the failure.
import { z } from "zod";
import api from "./api";
import { parseApiError, type ParsedApiError } from "./apiError";
import {
  parseCommunityDeleteResponse,
  parseCommunityFeedResponse,
  parseCommunityPublishResponse,
} from "./communitySchemas";
import { COMMUNITY_OCCASIONS } from "@/types";
import type {
  CommunityDeleteResponse,
  CommunityFeedQuery,
  CommunityFeedResponse,
  CommunityOccasion,
  CommunityPublishInput,
  CommunityPublishResponse,
} from "@/types";

// --- Contract constants -----------------------------------------------------
// Mirrored from docs/COMMUNITY_API_CONTRACT.md. The backend is the authority;
// these exist so the UI can refuse an obviously invalid publish before spending
// the user's bandwidth on it.

/** Multipart field name for the photograph. The backend accepts no other. */
export const IMAGE_FIELD = "image";
export const CAPTION_MAX_LENGTH = 300;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_IMAGE_MB = 5;
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const ACCEPTED_IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];
export const DEFAULT_PAGE_SIZE = 12;
export const MAX_PAGE_SIZE = 24;

/** Display labels for the canonical occasion vocabulary. */
export const OCCASION_LABELS: Record<CommunityOccasion, string> = {
  casual: "Casual",
  work: "Work",
  formal: "Formal",
  party: "Party",
  date: "Date",
  travel: "Travel",
  active: "Active",
  other: "Other",
};

/** The same vocabulary as an ordered list, ready for a <select>. */
export const COMMUNITY_OCCASION_OPTIONS: {
  value: CommunityOccasion;
  label: string;
}[] = COMMUNITY_OCCASIONS.map((value) => ({
  value,
  label: OCCASION_LABELS[value],
}));

// Legacy wardrobe/outfit values -> canonical Community values, matching the
// backend's normaliseOccasion. Used to pre-select the occasion of an outfit the
// user picked; the backend re-derives it regardless.
const LEGACY_OCCASION_ALIASES: Record<string, CommunityOccasion> = {
  office: "work",
  "date-night": "date",
  gym: "active",
  college: "casual",
  workout: "active",
  business: "work",
};

export const normaliseOccasion = (value: unknown): CommunityOccasion | null => {
  if (typeof value !== "string") return null;
  const key = value.trim().toLowerCase();
  if (!key) return null;
  if ((COMMUNITY_OCCASIONS as readonly string[]).includes(key)) {
    return key as CommunityOccasion;
  }
  return LEGACY_OCCASION_ALIASES[key] ?? null;
};

/**
 * Idempotency key for one publish attempt. Generate once per attempt and reuse
 * it for every retry of that attempt: a replay returns the original post rather
 * than creating a duplicate. A different photo means a different attempt.
 */
export const newClientRequestId = (): string => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // Fallback for browsers where randomUUID is unavailable (it needs a secure
  // context). Produces the same RFC 4122 v4 layout the backend expects.
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join("-");
};

// --- Errors -----------------------------------------------------------------

/**
 * Thrown when the request itself succeeded but the payload did not match the
 * contract. Carries an already-parsed error so callers handle it through the
 * same branch as a real API failure.
 */
export class CommunityRequestError extends Error {
  readonly parsed: ParsedApiError;

  constructor(parsed: ParsedApiError) {
    super(parsed.message);
    this.name = "CommunityRequestError";
    this.parsed = parsed;
  }
}

/** Normalises anything thrown by this module into a ParsedApiError. */
export const toCommunityError = (
  error: unknown,
  fallbackMessage: string
): ParsedApiError =>
  error instanceof CommunityRequestError
    ? error.parsed
    : parseApiError(error, fallbackMessage);

// --- Feed -------------------------------------------------------------------

const clampPage = (page: number | undefined): number =>
  Number.isFinite(page) && (page as number) >= 1 ? Math.floor(page as number) : 1;

const clampLimit = (limit: number | undefined): number => {
  if (!Number.isFinite(limit) || (limit as number) < 1) return DEFAULT_PAGE_SIZE;
  return Math.min(Math.floor(limit as number), MAX_PAGE_SIZE);
};

export const fetchCommunityFeed = async (
  query: CommunityFeedQuery = {},
  options: { signal?: AbortSignal } = {}
): Promise<CommunityFeedResponse> => {
  const params = new URLSearchParams({
    page: String(clampPage(query.page)),
    limit: String(clampLimit(query.limit)),
  });

  const response = await api.get(`/community/posts?${params.toString()}`, {
    signal: options.signal,
  });

  const parsed = parseCommunityFeedResponse(response.data);
  if (!parsed.ok) throw new CommunityRequestError(parsed.error);
  return parsed.data;
};

// --- Publish ----------------------------------------------------------------

/**
 * Publishes one photograph of a saved outfit.
 *
 * The photo is sent to OUR backend, which uploads it to Cloudinary server-side;
 * the browser never talks to Cloudinary and never sees an upload preset.
 *
 * The Content-Type is explicitly *unset* for this one request. The shared Axios
 * instance defaults to application/json, and Axios 1.x reads that default
 * before it looks at the body: with a JSON content type in place it runs the
 * FormData through formDataToJSON and posts a JSON string, which turns the File
 * into `{}` and loses the photograph entirely. Clearing the header lets the
 * browser write "multipart/form-data; boundary=..." itself - the boundary must
 * come from the browser and is never written by hand here.
 */
export const publishCommunityPost = async (
  input: CommunityPublishInput,
  options: { signal?: AbortSignal } = {}
): Promise<CommunityPublishResponse> => {
  const form = new FormData();
  form.append(IMAGE_FIELD, input.image);
  form.append("outfitId", input.outfitId);
  form.append("clientRequestId", input.clientRequestId);
  form.append("consentToShare", "true");
  if (input.caption) form.append("caption", input.caption);
  if (input.occasion) form.append("occasion", input.occasion);

  const response = await api.post("/community/posts", form, {
    signal: options.signal,
    // null (not undefined) removes the instance default: Axios drops null
    // headers when it builds the request, leaving the browser to set the
    // multipart Content-Type and its boundary.
    headers: { "Content-Type": null },
    // The upload is capped at 5 MB and Cloudinary is given 20 s server-side.
    timeout: 60000,
  });

  const parsed = parseCommunityPublishResponse(response.data);
  if (!parsed.ok) throw new CommunityRequestError(parsed.error);
  return parsed.data;
};

// --- Delete -----------------------------------------------------------------

export const deleteCommunityPost = async (
  postId: string,
  options: { signal?: AbortSignal } = {}
): Promise<CommunityDeleteResponse> => {
  const response = await api.delete(
    `/community/posts/${encodeURIComponent(postId)}`,
    { signal: options.signal }
  );

  const parsed = parseCommunityDeleteResponse(response.data);
  if (!parsed.ok) throw new CommunityRequestError(parsed.error);
  return parsed.data;
};

// --- Publishable outfits ----------------------------------------------------
// Not a Community endpoint, but publishing is only allowed for an outfit the
// caller has favourited or worn - exactly what /outfits/saved and
// /outfits/history return. Both are read here so the picker offers the same set
// the backend will accept, instead of guessing.

export interface PublishableOutfit {
  id: string;
  name: string;
  occasion: CommunityOccasion | null;
  itemCount: number;
  /** Why it is publishable: favourited, worn, or both. */
  source: "favourite" | "worn" | "both";
}

// Deliberately tolerant: these endpoints return raw Mongoose documents (_id,
// populated items), so only the fields the picker needs are read, and an entry
// without a usable id is skipped rather than shown as a broken option.
const rawOutfitSchema = z.object({
  _id: z.string().optional(),
  id: z.string().optional(),
  name: z.string().optional(),
  occasion: z.string().nullish(),
  items: z.array(z.unknown()).optional(),
  isFavourite: z.boolean().optional(),
  isWorn: z.boolean().optional(),
});

const outfitListSchema = z.union([
  z.object({ outfits: z.array(rawOutfitSchema) }),
  z.array(rawOutfitSchema),
]);

type RawOutfit = z.infer<typeof rawOutfitSchema>;

const readOutfitList = (payload: unknown): RawOutfit[] => {
  const parsed = outfitListSchema.safeParse(payload);
  if (!parsed.success) {
    throw new CommunityRequestError({
      status: null,
      code: "INVALID_SERVER_RESPONSE",
      message: "Your saved outfits could not be read. Please try again.",
      fields: {},
    });
  }
  return Array.isArray(parsed.data) ? parsed.data : parsed.data.outfits;
};

export const fetchPublishableOutfits = async (
  options: { signal?: AbortSignal } = {}
): Promise<PublishableOutfit[]> => {
  const [saved, worn] = await Promise.all([
    api.get("/outfits/saved", { signal: options.signal }),
    api.get("/outfits/history", { signal: options.signal }),
  ]);

  const byId = new Map<string, PublishableOutfit>();

  const collect = (payload: unknown, origin: "favourite" | "worn"): void => {
    for (const raw of readOutfitList(payload)) {
      const id = raw._id ?? raw.id;
      if (!id) continue;

      const existing = byId.get(id);
      if (existing) {
        // Present in both lists: favourited and worn.
        if (existing.source !== origin) existing.source = "both";
        continue;
      }

      byId.set(id, {
        id,
        name: raw.name?.trim() || "Untitled outfit",
        occasion: normaliseOccasion(raw.occasion),
        itemCount: raw.items?.length ?? 0,
        source: origin,
      });
    }
  };

  collect(saved.data, "favourite");
  collect(worn.data, "worn");

  return Array.from(byId.values());
};
