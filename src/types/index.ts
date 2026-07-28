// OOTD Community shapes live in their own file; re-exported so every consumer
// keeps importing from "@/types".
export * from "./community";

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  occupation?: string;
  avatar?: string;
  role: "user" | "admin";
  preferences?: UserPreferences;
  onboardingComplete?: boolean;
  mfaEnabled?: boolean;
  createdAt: string;
}

export interface UserPreferences {
  gender?: string;
  ageRange?: string;
  bodyType?: string;
  height?: string;
  size?: string;
  styleArchetypes?: string[];
  colourPalette?: string[];
  occasions?: string[];
  location?: string;
  budget?: string;
  styleGoals?: string[];
  shoppingFrequency?: string;
  shoppingPriority?: string;
  fitPreference?: string;
  comfortPriorities?: string[];
  preferredFabrics?: string[];
  avoidFabrics?: string[];
}

export interface WardrobeItem {
  id: string;
  userId?: string;
  name: string;
  category: string;
  colour: string;
  brand?: string;
  occasion?: string;
  season?: string;
  imageUrl?: string;
  tags?: string[];
  createdAt: string;
}

export interface Outfit {
  id: string;
  name: string;
  occasion: string;
  weather?: string;
  confidence: number;
  items: WardrobeItem[];
  imageUrl?: string;
  isFavourite: boolean;
  // Set once the outfit has been marked as worn. Together with isFavourite this
  // is what makes an outfit a *saved* outfit rather than a transient suggestion,
  // which is the backend's precondition for publishing it to the Community.
  isWorn?: boolean;
  isAiGenerated?: boolean;
  notes?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface Feedback {
  id: string;
  outfitId: string;
  outfitName?: string;
  rating: number;
  comment?: string;
  tags?: string[];
  createdAt: string;
}

export interface AuthResponse {
  // SECURITY: the session JWT lives in an HttpOnly cookie set by the backend;
  // token is only present for backwards compatibility and is never stored.
  token?: string;
  user: User;
}

// Login can either complete immediately or require an MFA challenge.
export type LoginResult =
  | { mfaRequired: true; tempToken: string; user?: never }
  | ({ mfaRequired?: false } & AuthResponse);

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface StyleInsight {
  type: "tip" | "warning" | "achievement" | "improvement";
  title: string;
  description: string;
}

export interface MonthlyScore {
  month: string;
  score: number;
}

export interface StyleDNA {
  dominantStyle: string;
  colourPersonality: string;
  occasionBalance: Record<string, number>;
  topColours: string[];
  styleScore: number;
  archetypes: string[];
  colourDistribution: Record<string, number>;
  insights: StyleInsight[];
  monthlyScores: MonthlyScore[];
}

export interface MissingItem {
  name: string;
  category: string;
}

export interface GapAnalysis {
  totalItems: number;
  possibleOutfits: number;
  missingItems: MissingItem[];
  completionScore?: number;
}

export interface Weather {
  temperature: number;
  condition: string;
  humidity: number;
  windSpeed: number;
}

export interface DashboardStats {
  totalItems: number;
  outfitsGenerated: number;
  savedOutfits: number;
  avgConfidence: number;
}

export interface AdminUser extends User {
  wardrobeCount: number;
  outfitCount: number;
  lastActive: string;
  status: "active" | "inactive" | "suspended";
}

export interface PlanEntry {
  date: string;
  outfitId?: string;
  outfit?: Outfit;
  notes?: string;
  weather?: string;
  occasion?: string;
}

export interface NotificationItem {
  id: string;
  type: "outfit" | "tip" | "system";
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}
