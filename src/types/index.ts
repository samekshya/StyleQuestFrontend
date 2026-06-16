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
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface StyleDNA {
  dominantStyle: string;
  colourPersonality: string;
  occasionBalance: Record<string, number>;
  topColours: string[];
  styleScore: number;
  archetypes: string[];
}

export interface GapAnalysis {
  gaps: string[];
  recommendations: Partial<WardrobeItem>[];
  completionScore: number;
  missingCategories: string[];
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
