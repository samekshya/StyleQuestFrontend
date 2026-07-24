// SECURITY: Frontend input validation - mirrors the backend validators so bad
// input is rejected before it ever reaches the network. This is a UX and
// defence-in-depth layer only; the backend remains the authority.
import { z } from "zod";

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

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type WardrobeItemInput = z.infer<typeof wardrobeItemSchema>;
