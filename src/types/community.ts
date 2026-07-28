// OOTD Community - the wire shapes of /api/community, mirroring the backend
// contract (StyleQuestBackend/docs/COMMUNITY_API_CONTRACT.md).
//
// Every field below is one the API actually returns. Nothing is invented for the
// UI, so a screen can never render a value the backend does not send.
//
// Note the American "color" on outfit items: the backend stores the British
// "colour" on WardrobeItem and renames it in its DTO layer, so these types
// follow the wire format rather than the wardrobe spelling used elsewhere.

// Canonical occasion vocabulary. Legacy wardrobe values ("office", "date-night",
// "gym", "college") are normalised by the backend on read - they never reach the
// Community API in their stored form.
export const COMMUNITY_OCCASIONS = [
  "casual",
  "work",
  "formal",
  "party",
  "date",
  "travel",
  "active",
  "other",
] as const;

export type CommunityOccasion = (typeof COMMUNITY_OCCASIONS)[number];

export interface CommunityPostImage {
  url: string;
  width: number;
  height: number;
}

// The publication-time snapshot: name, category and colour only. No prices,
// wear counts, image urls or item ids are ever exposed by the backend.
//
// `name` and `color` are typed nullable because the snapshot is taken from
// wardrobe items that may have been saved without them; only `category` is
// guaranteed. The UI must render a missing value as absent, never as "null".
export interface CommunityPostItem {
  name: string | null;
  category: string;
  color: string | null;
}

export interface CommunityPostOutfit {
  name: string | null;
  items: CommunityPostItem[];
}

export interface CommunityPostAuthor {
  displayName: string;
  avatarUrl: string | null;
}

export interface CommunityPost {
  id: string;
  image: CommunityPostImage;
  caption: string | null;
  // The backend derives an occasion when one is not supplied, but the DTO
  // permits null, so the card treats it as an optional detail.
  occasion: CommunityOccasion | null;
  createdAt: string;
  author: CommunityPostAuthor;
  outfit: CommunityPostOutfit;
  // Computed server-side from the authenticated session, never from the client.
  isOwner: boolean;
}

export interface CommunityPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
}

export interface CommunityFeedResponse {
  posts: CommunityPost[];
  pagination: CommunityPagination;
}

// 201 on a new publish, 200 with alreadyPublished: true when the same
// clientRequestId is replayed.
export interface CommunityPublishResponse {
  post: CommunityPost;
  alreadyPublished: boolean;
}

export interface CommunityDeleteResponse {
  success: boolean;
  id: string;
}

export interface CommunityFeedQuery {
  page?: number;
  limit?: number;
}

// Sent as multipart/form-data; the photograph must use the "image" field name.
export interface CommunityPublishInput {
  outfitId: string;
  image: File;
  // Idempotency key: one fresh UUID per publish attempt, reused across retries
  // of that attempt so a retry returns the original post instead of a duplicate.
  clientRequestId: string;
  consentToShare: true;
  caption?: string;
  occasion?: CommunityOccasion;
}

// Stable error codes from the Community error envelope. The list is closed on
// the backend, so the UI can branch on a code instead of matching message text.
export type CommunityErrorCode =
  | "VALIDATION_ERROR"
  | "IMAGE_REQUIRED"
  | "UNSUPPORTED_IMAGE_TYPE"
  | "SHARING_CONSENT_REQUIRED"
  | "AUTHENTICATION_REQUIRED"
  | "CSRF_TOKEN_INVALID"
  | "OUTFIT_NOT_FOUND"
  | "COMMUNITY_POST_NOT_FOUND"
  | "IMAGE_TOO_LARGE"
  | "RATE_LIMIT_EXCEEDED"
  | "COMMUNITY_POST_CREATE_FAILED"
  | "INTERNAL_ERROR"
  | "MEDIA_UPLOAD_FAILED"
  | "MEDIA_DELETE_FAILED"
  | "COMMUNITY_FEED_FAILED";
