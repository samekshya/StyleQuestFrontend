// SECURITY: Frontend input validation - mirrors the backend validators so bad
// input is rejected before it ever reaches the network. This is a UX and
// defence-in-depth layer only; the backend remains the authority.
import { z } from "zod";
import { COMMUNITY_OCCASIONS } from "@/types";
import {
  ACCEPTED_IMAGE_TYPES,
  CAPTION_MAX_LENGTH,
  MAX_IMAGE_BYTES,
  MAX_IMAGE_MB,
} from "./community";

export const registerSchema = z
  .object({
    name: z
      .string()
      .min(2, "Name must be at least 2 characters")
      .max(50, "Name must be at most 50 characters"),
    email: z.string().email("Invalid email address"),
    phone: z.string().optional(),
    age: z.string().optional(),
    occupation: z.string().optional(),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Must contain at least one uppercase letter")
      .regex(/[0-9]/, "Must contain at least one number")
      .regex(/[^A-Za-z0-9]/, "Must contain at least one special character"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

// Categories match the values used by the wardrobe form and backend,
// not lowercase slugs - changing them would break existing data.
export const wardrobeItemSchema = z.object({
  name: z
    .string()
    .min(1, "Item name is required")
    .max(100, "Name must be at most 100 characters"),
  category: z.enum(["Top", "Bottom", "Shoes", "Outerwear", "Accessory", "Bag"], {
    message: "Select a category",
  }),
  colour: z.string().min(1, "Colour is required"),
  brand: z.string().max(50, "Brand must be at most 50 characters").optional(),
  price: z
    .number()
    .min(0, "Price cannot be negative")
    .max(100000, "Price is too large")
    .optional(),
});

export const mfaCodeSchema = z.object({
  token: z
    .string()
    .length(6, "Enter the 6-digit code")
    .regex(/^\d{6}$/, "Code must be 6 digits"),
});

// OOTD Community - mirrors the multipart rules the backend enforces on
// POST /api/community/posts so the user is told what is wrong before a 5 MB
// upload is spent on a request that will be refused.
export const communityPublishSchema = z.object({
  outfitId: z.string().min(1, "Choose one of your saved outfits."),
  caption: z
    .string()
    .max(
      CAPTION_MAX_LENGTH,
      `Keep the caption to ${CAPTION_MAX_LENGTH} characters or fewer.`
    )
    .optional(),
  occasion: z.enum(COMMUNITY_OCCASIONS).optional(),
  // Publishing is refused without an explicit, affirmative consent.
  consentToShare: z.literal(true, {
    message: "Confirm you want to share this photo before publishing.",
  }),
});

/**
 * Checks the chosen photograph against the documented upload rules. Returns an
 * error message, or null when the file looks acceptable.
 *
 * The browser-reported type is only a hint - the backend re-checks the real
 * type from the file's magic bytes, so a renamed GIF is still rejected there.
 */
export const validateCommunityImage = (file: File | null): string | null => {
  if (!file) return "Add a photo of your outfit.";
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return "Only JPEG, PNG and WebP photos are accepted.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `The photo must be ${MAX_IMAGE_MB} MB or smaller.`;
  }
  return null;
};

export type CommunityPublishFields = z.infer<typeof communityPublishSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type WardrobeItemInput = z.infer<typeof wardrobeItemSchema>;
