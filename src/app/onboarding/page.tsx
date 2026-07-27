"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Wand2,
  Upload,
  User,
  UserCheck,
  Users,
  Calendar,
  Ruler,
  Tag,
  Lock,
  Minimize2,
  GraduationCap,
  Zap,
  Briefcase,
  Leaf,
  Flame,
  Coffee,
  Moon,
  Dumbbell,
  Award,
  MapPin,
  Wallet,
  ShoppingBag,
  Crown,
  Target,
  Clock,
  TrendingUp,
  Heart,
  RefreshCw,
  ShoppingCart,
  Star,
  Shield,
  DollarSign,
  Wind,
  Maximize2,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Info,
} from "lucide-react";
import { cn } from "@/lib/utils";
import api from "@/lib/api";
import { Dropdown } from "@/components/ui/Dropdown";
import type { UserPreferences } from "@/types";

const stepPreviews = [
  { icon: Wand2, title: "Style quiz", desc: "Tell us your preferences" },
  { icon: Upload, title: "Your wardrobe", desc: "Add your clothing items" },
  { icon: Sparkles, title: "Get styled", desc: "AI creates your outfits" },
];

const genders = [
  { value: "feminine", label: "Feminine", icon: User },
  { value: "masculine", label: "Masculine", icon: UserCheck },
  { value: "non-binary", label: "Non-binary", icon: Users },
];

const ageRanges = [
  { value: "18-24", label: "18 to 24" },
  { value: "25-34", label: "25 to 34" },
  { value: "35-44", label: "35 to 44" },
  { value: "45+", label: "45 and above" },
];

const sizes = ["XS", "S", "M", "L", "XL", "XXL"].map((s) => ({
  value: s,
  label: s,
}));

const bodyTypes = [
  {
    value: "rectangle",
    label: "Rectangle",
    path: "M14 4 L26 4 L26 36 L14 36 Z",
  },
  {
    value: "pear",
    label: "Pear",
    path: "M16 4 L24 4 L26 20 L29 36 L11 36 L14 20 Z",
  },
  {
    value: "hourglass",
    label: "Hourglass",
    path: "M12 4 L28 4 L22 20 L28 36 L12 36 L18 20 Z",
  },
  {
    value: "inverted-triangle",
    label: "Inverted triangle",
    path: "M10 4 L30 4 L24 36 L16 36 Z",
  },
];

const styles = [
  { value: "minimalist", label: "Minimalist", desc: "Clean", icon: Minimize2 },
  { value: "classic", label: "Classic", desc: "Timeless", icon: GraduationCap },
  { value: "streetwear", label: "Streetwear", desc: "Bold", icon: Zap },
  {
    value: "professional",
    label: "Professional",
    desc: "Polished",
    icon: Briefcase,
  },
  { value: "bohemian", label: "Bohemian", desc: "Free", icon: Leaf },
  { value: "edgy", label: "Edgy", desc: "Daring", icon: Flame },
];

const colours = [
  { name: "Obsidian", hex: "#0D0D0B" },
  { name: "Ivory", hex: "#F7F5F0" },
  { name: "Navy", hex: "#1E3A5F" },
  { name: "Forest", hex: "#2D6A4F" },
  { name: "Burgundy", hex: "#7B2D3E" },
  { name: "Blush", hex: "#E8B4B8" },
  { name: "Mustard", hex: "#C9A86C" },
  { name: "Slate", hex: "#64748B" },
  { name: "Terracotta", hex: "#C4704F" },
];

const occasions = [
  { value: "casual", label: "Casual", icon: Coffee },
  { value: "work", label: "Work", icon: Briefcase },
  { value: "college", label: "College", icon: GraduationCap },
  { value: "date-night", label: "Date night", icon: Moon },
  { value: "gym", label: "Gym", icon: Dumbbell },
  { value: "formal", label: "Formal", icon: Award },
];

const budgets = [
  {
    value: "budget",
    label: "Budget-friendly",
    desc: "Great style without the cost",
    icon: Wallet,
  },
  {
    value: "mid-range",
    label: "Mid-range",
    desc: "Quality pieces, considered spending",
    icon: ShoppingBag,
  },
  {
    value: "premium",
    label: "Premium",
    desc: "Investment pieces, luxury labels",
    icon: Crown,
  },
];

const styleGoals = [
  {
    value: "effortless",
    label: "Look put together effortlessly",
    desc: "Consistent style without spending mental energy",
    icon: Target,
  },
  {
    value: "save-time",
    label: "Save time getting dressed",
    desc: "Quick morning decisions with AI help",
    icon: Clock,
  },
  {
    value: "maximise-wardrobe",
    label: "Get more from what I own",
    desc: "Maximise outfit combinations from existing clothes",
    icon: Wallet,
  },
  {
    value: "develop-style",
    label: "Develop my personal style",
    desc: "Build a consistent aesthetic over time",
    icon: TrendingUp,
  },
  {
    value: "work-style",
    label: "Dress better for work",
    desc: "Professional looks that feel authentic",
    icon: Briefcase,
  },
  {
    value: "confidence",
    label: "Feel more confident",
    desc: "Outfits that match how I want to feel",
    icon: Heart,
  },
];

const itemBudgets = [
  {
    value: "budget",
    label: "Budget conscious",
    desc: "Under $30 per item",
    icon: Wallet,
  },
  {
    value: "mid-range",
    label: "Mid range",
    desc: "$30 to $100 per item",
    icon: ShoppingBag,
  },
  {
    value: "premium",
    label: "Premium",
    desc: "Over $100 per item",
    icon: Crown,
  },
];

const shoppingFrequencies = [
  {
    value: "rarely",
    label: "Rarely",
    desc: "A few times per year",
    icon: Calendar,
  },
  {
    value: "seasonally",
    label: "Seasonally",
    desc: "Every few months",
    icon: RefreshCw,
  },
  {
    value: "monthly",
    label: "Monthly",
    desc: "Once or twice a month",
    icon: ShoppingCart,
  },
  {
    value: "frequently",
    label: "Frequently",
    desc: "Weekly or more",
    icon: Zap,
  },
];

const shoppingPriorities = [
  { value: "style", label: "Style and design", icon: Star },
  { value: "quality", label: "Quality and durability", icon: Shield },
  { value: "value", label: "Value for money", icon: DollarSign },
];

const fitPreferences = [
  {
    value: "fitted",
    label: "Fitted",
    desc: "Close to the body",
    icon: User,
  },
  {
    value: "regular",
    label: "Regular",
    desc: "Standard fit",
    icon: Users,
  },
  {
    value: "relaxed",
    label: "Relaxed",
    desc: "Comfortable and loose",
    icon: Wind,
  },
  {
    value: "oversized",
    label: "Oversized",
    desc: "Very relaxed and roomy",
    icon: Maximize2,
  },
];

const comfortOptions = [
  "Breathable fabrics",
  "Stretch and movement",
  "Non-restrictive waistbands",
  "Soft textures",
  "Lightweight materials",
  "Warm and cosy",
  "Easy care and wash",
];

const fabricOptions = [
  "Cotton",
  "Denim",
  "Linen",
  "Silk",
  "Wool",
  "Knit",
  "Synthetic",
  "Leather",
];

const cardBorder = "0.5px solid #E5E3DC";

const selectionBorder = (selected: boolean) => ({
  border: cardBorder,
  borderLeft: selected ? "3px solid #0F7B6F" : "3px solid #E5E3DC",
});

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [validationMessage, setValidationMessage] = useState("");
  const [completionError, setCompletionError] = useState("");

  const [prefs, setPrefs] = useState<UserPreferences>({
    gender: "",
    ageRange: "",
    bodyType: "",
    height: "",
    size: "",
    styleArchetypes: [],
    colourPalette: [],
    occasions: [],
    location: "",
    budget: "",
    styleGoals: [],
    shoppingFrequency: "",
    shoppingPriority: "",
    fitPreference: "",
    comfortPriorities: [],
    preferredFabrics: [],
    avoidFabrics: [],
  });

  const update = (key: keyof UserPreferences, value: unknown) => {
    setPrefs((p) => ({ ...p, [key]: value }));
    setValidationMessage("");
  };

  const toggleArr = (
    key:
      | "styleArchetypes"
      | "colourPalette"
      | "occasions"
      | "styleGoals"
      | "comfortPriorities"
      | "preferredFabrics"
      | "avoidFabrics",
    val: string
  ) => {
    const arr = (prefs[key] as string[]) || [];
    if (arr.includes(val)) {
      update(
        key,
        arr.filter((v) => v !== val)
      );
    } else {
      update(key, [...arr, val]);
    }
  };

  const validateStep = (currentStep: number) => {
    if (currentStep === 1) return true;
    if (currentStep === 2) {
      return Boolean(
        prefs.gender &&
          prefs.ageRange &&
          prefs.bodyType &&
          prefs.height &&
          prefs.size
      );
    }
    if (currentStep === 3) {
      return Boolean(
        prefs.styleArchetypes?.length && prefs.colourPalette?.length
      );
    }
    if (currentStep === 4) {
      return Boolean(
        prefs.occasions?.length && prefs.location?.trim() && prefs.budget
      );
    }
    if (currentStep === 5) return Boolean(prefs.styleGoals?.length);
    if (currentStep === 6) {
      return Boolean(
        prefs.budget && prefs.shoppingFrequency && prefs.shoppingPriority
      );
    }
    if (currentStep === 7) {
      return Boolean(
        prefs.fitPreference &&
          prefs.comfortPriorities?.length &&
          prefs.preferredFabrics?.length
      );
    }
    return true;
  };

  const goNext = () => {
    if (!validateStep(step)) {
      setValidationMessage(
        "Choose the options that feel right for you before continuing."
      );
      return;
    }
    setValidationMessage("");
    setStep((current) => Math.min(current + 1, 8));
  };

  const goBack = () => {
    setValidationMessage("");
    setStep((current) => Math.max(current - 1, 1));
  };

  const handleComplete = async () => {
    setSubmitting(true);
    setCompletionError("");
    try {
      await api.patch("/user/preferences", prefs);
      router.push("/dashboard");
    } catch {
      setCompletionError(
        "Your style profile is ready. Please try entering StyleQuest again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const secondaryBtn =
    "h-12 px-6 bg-white text-obsidian text-[13px] font-sans font-medium tracking-[0.02em] rounded-lg hover:bg-parchment/40 transition-colors";
  const primaryBtn =
    "h-12 px-6 bg-obsidian text-ivory text-[13px] font-sans font-medium tracking-[0.02em] rounded-lg hover:bg-obsidian/90 transition-colors disabled:opacity-40";

  const navigation = (
    <div>
      {validationMessage && (
        <div className="mb-4 flex items-start gap-2 rounded-lg bg-ruby-light px-3.5 py-3">
          <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-ruby" />
          <p className="text-[11px] font-sans font-light leading-relaxed text-ruby">
            {validationMessage}
          </p>
        </div>
      )}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={goBack}
          className={cn(secondaryBtn, "flex items-center gap-2")}
          style={{ border: cardBorder }}
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <button
          type="button"
          onClick={goNext}
          className={cn(
            primaryBtn,
            "flex flex-1 items-center justify-center gap-2"
          )}
        >
          Next
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[640px] mx-auto px-6 py-12">
        <div className="mb-10">
          <div className="flex gap-1.5 mb-2">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
              <div
                key={s}
                className={cn(
                  "flex-1 h-0.5 rounded-full transition-colors duration-300",
                  s < step
                    ? "bg-obsidian"
                    : s === step
                      ? "bg-emerald"
                      : "bg-parchment"
                )}
              />
            ))}
          </div>
          <p className="text-[11px] font-sans font-light text-stone text-right">
            Step {step} of 8
          </p>
        </div>

        {step === 1 && (
          <div>
            <h1 className="font-serif italic text-[36px] text-obsidian leading-tight mb-3">
              Let us get to know your style
            </h1>
            <p className="text-[13px] font-sans font-light text-stone leading-relaxed mb-10">
              Answer a few questions and our AI will create personalised
              outfit suggestions from your wardrobe.
            </p>

            <div className="grid grid-cols-3 gap-4 mb-8">
              {stepPreviews.map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="bg-white rounded-xl p-5 flex flex-col items-center text-center"
                  style={{ border: cardBorder }}
                >
                  <div className="w-10 h-10 rounded-full bg-emerald-light flex items-center justify-center mb-3">
                    <Icon className="h-[18px] w-[18px] text-emerald" strokeWidth={1.75} />
                  </div>
                  <p className="text-[12px] font-sans font-medium text-obsidian mb-0.5">
                    {title}
                  </p>
                  <p className="text-[11px] font-sans font-light text-stone">
                    {desc}
                  </p>
                </div>
              ))}
            </div>

            <div
              className="bg-sapphire-light rounded-xl p-4 flex gap-3 mb-10"
              style={{ border: "0.5px solid #1E56A0" }}
            >
              <Sparkles className="h-4 w-4 text-sapphire flex-shrink-0 mt-0.5" />
              <p className="text-[12px] font-sans font-light text-sapphire leading-relaxed">
                This takes about 3 minutes. The AI needs your preferences to
                generate accurate outfit suggestions.
              </p>
            </div>

            <button
              onClick={goNext}
              className={cn(
                primaryBtn,
                "flex w-full items-center justify-center gap-2"
              )}
            >
              Get started
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {step === 2 && (
          <div>
            <h1 className="font-serif italic text-[28px] text-obsidian leading-tight mb-2">
              Tell us about yourself
            </h1>
            <p className="text-[12px] font-sans font-light text-stone mb-8">
              This helps our AI suggest outfits that suit your shape and size.
            </p>

            <div className="space-y-7">
              <div>
                <p className="text-[11px] font-sans font-normal text-stone tracking-[0.08em] mb-3">
                  Gender expression
                </p>
                <div className="grid grid-cols-3 gap-3">
                  {genders.map(({ value, label, icon: Icon }) => {
                    const selected = prefs.gender === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => update("gender", value)}
                        className="bg-white rounded-xl p-4 flex flex-col items-center gap-2 transition-all"
                        style={selectionBorder(selected)}
                      >
                        <Icon
                          className={cn(
                            "h-5 w-5",
                            selected ? "text-emerald" : "text-stone"
                          )}
                          strokeWidth={1.75}
                        />
                        <span
                          className={cn(
                            "text-[12px] font-sans",
                            selected
                              ? "text-emerald font-medium"
                              : "text-obsidian font-light"
                          )}
                        >
                          {label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <Dropdown
                label="Age range"
                icon={<Calendar />}
                options={ageRanges}
                value={prefs.ageRange}
                onChange={(v) => update("ageRange", v)}
                placeholder="Select your age range"
              />

              <div>
                <p className="text-[11px] font-sans font-normal text-stone tracking-[0.08em] mb-3">
                  Body type
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {bodyTypes.map(({ value, label, path }) => {
                    const selected = prefs.bodyType === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => update("bodyType", value)}
                        className="bg-white rounded-xl p-4 flex items-center gap-4 transition-all"
                        style={selectionBorder(selected)}
                      >
                        <svg
                          width="40"
                          height="40"
                          viewBox="0 0 40 40"
                          className={selected ? "text-emerald" : "text-stone"}
                        >
                          <path
                            d={path}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span
                          className={cn(
                            "text-[12px] font-sans",
                            selected
                              ? "text-emerald font-medium"
                              : "text-obsidian font-light"
                          )}
                        >
                          {label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[11px] font-sans font-normal text-stone tracking-[0.08em] mb-2">
                    Height
                  </p>
                  <div className="relative">
                    <Ruler className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone pointer-events-none" />
                    <input
                      value={prefs.height}
                      onChange={(e) => update("height", e.target.value)}
                      placeholder="e.g. 5 ft 6 in"
                      className="w-full h-12 bg-white rounded-lg text-[13px] font-sans font-light text-obsidian pl-10 pr-3.5 placeholder:text-stone/50 focus:outline-none focus:shadow-[0_0_0_3px_rgba(15,123,111,0.15)] focus:border-emerald transition-all"
                      style={{ border: cardBorder }}
                    />
                  </div>
                </div>
                <Dropdown
                  label="Size"
                  icon={<Tag />}
                  options={sizes}
                  value={prefs.size}
                  onChange={(v) => update("size", v)}
                  placeholder="Select size"
                />
              </div>

              <div className="h-px bg-parchment" />

              <div
                className="bg-sapphire-light rounded-xl p-4 flex gap-3"
                style={{ border: "0.5px solid #1E56A0" }}
              >
                <Lock className="h-4 w-4 text-sapphire flex-shrink-0 mt-0.5" />
                <p className="text-[12px] font-sans font-light text-sapphire leading-relaxed">
                  Your body data is private and only used for AI
                  recommendations. It is never shared.
                </p>
              </div>

              {navigation}
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h1 className="font-serif italic text-[28px] text-obsidian leading-tight mb-2">
              What is your style?
            </h1>
            <p className="text-[12px] font-sans font-light text-stone mb-8">
              Select all that resonate with you. This trains our AI on your
              taste.
            </p>

            <div className="grid grid-cols-2 gap-3 mb-8">
              {styles.map(({ value, label, desc, icon: Icon }) => {
                const selected = prefs.styleArchetypes?.includes(value);
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => toggleArr("styleArchetypes", value)}
                    className="bg-white rounded-xl p-5 flex flex-col items-start gap-2 text-left transition-all"
                    style={selectionBorder(!!selected)}
                  >
                    <Icon
                      className={cn(
                        "h-6 w-6",
                        selected ? "text-emerald" : "text-stone"
                      )}
                      strokeWidth={1.5}
                    />
                    <span
                      className={cn(
                        "font-serif italic text-[15px]",
                        selected ? "text-emerald" : "text-obsidian"
                      )}
                    >
                      {label}
                    </span>
                    <span className="text-[11px] font-sans font-light text-stone">
                      {desc}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="h-px bg-parchment mb-8" />

            <p className="text-[11px] font-sans font-normal text-stone tracking-[0.08em] mb-4">
              Preferred colours
            </p>
            <div className="flex flex-wrap gap-4 mb-10">
              {colours.map(({ name, hex }) => {
                const selected = prefs.colourPalette?.includes(name);
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => toggleArr("colourPalette", name)}
                    className="flex flex-col items-center gap-1.5"
                    aria-label={name}
                  >
                    <span
                      className={cn(
                        "w-8 h-8 rounded-full transition-all",
                        selected && "ring-[3px] ring-emerald ring-offset-2"
                      )}
                      style={{
                        backgroundColor: hex,
                        border:
                          name === "Ivory" ? cardBorder : "none",
                      }}
                    />
                    <span className="text-[10px] font-sans font-light text-stone">
                      {name}
                    </span>
                  </button>
                );
              })}
            </div>

            {navigation}
          </div>
        )}

        {step === 4 && (
          <div>
            <h1 className="font-serif italic text-[28px] text-obsidian leading-tight mb-2">
              Your lifestyle
            </h1>
            <p className="text-[12px] font-sans font-light text-stone mb-8">
              What occasions do you dress for most?
            </p>

            <div className="grid grid-cols-2 gap-3 mb-8">
              {occasions.map(({ value, label, icon: Icon }) => {
                const selected = prefs.occasions?.includes(value);
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => toggleArr("occasions", value)}
                    className="bg-white rounded-xl px-5 py-4 flex items-center gap-3 text-left transition-all"
                    style={selectionBorder(!!selected)}
                  >
                    <Icon
                      className={cn(
                        "h-5 w-5 flex-shrink-0",
                        selected ? "text-emerald" : "text-stone"
                      )}
                      strokeWidth={1.75}
                    />
                    <span
                      className={cn(
                        "text-[13px] font-sans",
                        selected
                          ? "text-emerald font-medium"
                          : "text-obsidian font-light"
                      )}
                    >
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="h-px bg-parchment mb-8" />

            <div className="mb-7">
              <p className="text-[12px] font-sans font-light text-stone mb-2">
                Your location
              </p>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone pointer-events-none" />
                <input
                  value={prefs.location}
                  onChange={(e) => update("location", e.target.value)}
                  placeholder="City, Country"
                  className="w-full h-12 bg-white rounded-lg text-[13px] font-sans font-light text-obsidian pl-10 pr-3.5 placeholder:text-stone/50 focus:outline-none focus:shadow-[0_0_0_3px_rgba(15,123,111,0.15)] focus:border-emerald transition-all"
                  style={{ border: cardBorder }}
                />
              </div>
            </div>

            <div className="mb-8">
              <p className="text-[11px] font-sans font-normal text-stone tracking-[0.08em] mb-3">
                Budget preference
              </p>
              <div className="grid grid-cols-3 gap-3">
                {budgets.map(({ value, label, desc, icon: Icon }) => {
                  const selected = prefs.budget === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => update("budget", value)}
                      className="bg-white rounded-xl p-4 flex flex-col items-start gap-2 text-left transition-all"
                      style={selectionBorder(selected)}
                    >
                      <Icon
                        className={cn(
                          "h-5 w-5",
                          selected ? "text-emerald" : "text-stone"
                        )}
                        strokeWidth={1.75}
                      />
                      <span
                        className={cn(
                          "text-[12px] font-sans",
                          selected
                            ? "text-emerald font-medium"
                            : "text-obsidian font-light"
                        )}
                      >
                        {label}
                      </span>
                      <span className="text-[11px] font-sans font-light text-stone leading-snug">
                        {desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="h-px bg-parchment mb-8" />

            <div
              className="bg-sapphire-light rounded-xl p-4 flex gap-3 mb-8"
              style={{ border: "0.5px solid #1E56A0" }}
            >
              <Sparkles className="h-4 w-4 text-sapphire flex-shrink-0 mt-0.5" />
              <p className="text-[12px] font-sans font-light text-sapphire leading-relaxed">
                Our AI will now analyse your preferences and generate
                personalised outfit combinations from your wardrobe.
              </p>
            </div>

            {navigation}
          </div>
        )}

        {step === 5 && (
          <div>
            <h1 className="font-serif italic text-[28px] text-obsidian leading-tight mb-2">
              What are your style goals?
            </h1>
            <p className="text-[12px] font-sans font-light text-stone mb-8">
              Select all that apply to you
            </p>

            <div className="grid grid-cols-2 gap-3 mb-8">
              {styleGoals.map(({ value, label, desc, icon: Icon }) => {
                const selected = prefs.styleGoals?.includes(value);
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => toggleArr("styleGoals", value)}
                    className="bg-white rounded-xl p-5 flex flex-col items-start gap-2 text-left transition-all"
                    style={selectionBorder(!!selected)}
                  >
                    <Icon
                      className={cn(
                        "h-5 w-5",
                        selected ? "text-emerald" : "text-stone"
                      )}
                      strokeWidth={1.75}
                    />
                    <span
                      className={cn(
                        "font-serif italic text-[15px] leading-snug",
                        selected ? "text-emerald" : "text-obsidian"
                      )}
                    >
                      {label}
                    </span>
                    <span className="text-[10px] font-sans font-light text-stone leading-relaxed">
                      {desc}
                    </span>
                  </button>
                );
              })}
            </div>

            {navigation}
          </div>
        )}

        {step === 6 && (
          <div>
            <h1 className="font-serif italic text-[28px] text-obsidian leading-tight mb-2">
              Your budget and shopping style
            </h1>
            <p className="text-[12px] font-sans font-light text-stone leading-relaxed mb-8">
              This helps AI prioritise recommendations that fit your lifestyle
            </p>

            <div className="space-y-8">
              <div>
                <p className="text-[12px] font-sans font-light text-stone mb-3">
                  Typical budget per clothing item
                </p>
                <div className="grid grid-cols-3 gap-3">
                  {itemBudgets.map(({ value, label, desc, icon: Icon }) => {
                    const selected = prefs.budget === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => update("budget", value)}
                        className="bg-white rounded-xl p-4 flex flex-col items-start gap-2 text-left transition-all"
                        style={selectionBorder(selected)}
                      >
                        <Icon
                          className={cn(
                            "h-5 w-5",
                            selected ? "text-emerald" : "text-stone"
                          )}
                          strokeWidth={1.75}
                        />
                        <span
                          className={cn(
                            "text-[11px] font-sans leading-snug",
                            selected
                              ? "text-emerald font-medium"
                              : "text-obsidian font-light"
                          )}
                        >
                          {label}
                        </span>
                        <span className="text-[10px] font-sans font-light text-stone leading-snug">
                          {desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="h-px bg-parchment" />

              <div>
                <p className="text-[12px] font-sans font-light text-stone mb-3">
                  How often do you shop for clothes?
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {shoppingFrequencies.map(
                    ({ value, label, desc, icon: Icon }) => {
                      const selected = prefs.shoppingFrequency === value;
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => update("shoppingFrequency", value)}
                          className="bg-white rounded-xl p-3.5 flex flex-col items-start gap-2 text-left transition-all"
                          style={selectionBorder(selected)}
                        >
                          <Icon
                            className={cn(
                              "h-4 w-4",
                              selected ? "text-emerald" : "text-stone"
                            )}
                            strokeWidth={1.75}
                          />
                          <span
                            className={cn(
                              "text-[11px] font-sans",
                              selected
                                ? "text-emerald font-medium"
                                : "text-obsidian font-light"
                            )}
                          >
                            {label}
                          </span>
                          <span className="text-[9px] font-sans font-light text-stone leading-snug">
                            {desc}
                          </span>
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              <div className="h-px bg-parchment" />

              <div>
                <p className="text-[12px] font-sans font-light text-stone mb-3">
                  What matters most when you shop?
                </p>
                <div className="grid grid-cols-3 gap-3">
                  {shoppingPriorities.map(({ value, label, icon: Icon }) => {
                    const selected = prefs.shoppingPriority === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => update("shoppingPriority", value)}
                        className="bg-white rounded-xl p-4 flex items-center gap-2.5 text-left transition-all"
                        style={selectionBorder(selected)}
                      >
                        <Icon
                          className={cn(
                            "h-4 w-4 flex-shrink-0",
                            selected ? "text-emerald" : "text-stone"
                          )}
                          strokeWidth={1.75}
                        />
                        <span
                          className={cn(
                            "text-[10px] font-sans leading-snug",
                            selected
                              ? "text-emerald font-medium"
                              : "text-obsidian font-light"
                          )}
                        >
                          {label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {navigation}
            </div>
          </div>
        )}

        {step === 7 && (
          <div>
            <h1 className="font-serif italic text-[28px] text-obsidian leading-tight mb-2">
              How do you like your clothes to fit?
            </h1>
            <p className="text-[12px] font-sans font-light text-stone leading-relaxed mb-8">
              Your comfort preferences help AI find outfits you will actually wear
            </p>

            <div className="space-y-8">
              <div>
                <p className="text-[12px] font-sans font-light text-stone mb-3">
                  Overall fit preference
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {fitPreferences.map(({ value, label, desc, icon: Icon }) => {
                    const selected = prefs.fitPreference === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => update("fitPreference", value)}
                        className="bg-white rounded-xl p-3.5 flex flex-col items-start gap-2 text-left transition-all"
                        style={selectionBorder(selected)}
                      >
                        <Icon
                          className={cn(
                            "h-5 w-5",
                            selected ? "text-emerald" : "text-stone"
                          )}
                          strokeWidth={1.75}
                        />
                        <span
                          className={cn(
                            "text-[11px] font-sans",
                            selected
                              ? "text-emerald font-medium"
                              : "text-obsidian font-light"
                          )}
                        >
                          {label}
                        </span>
                        <span className="text-[9px] font-sans font-light text-stone leading-snug">
                          {desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="h-px bg-parchment" />

              <div>
                <p className="text-[12px] font-sans font-light text-stone mb-3">
                  What matters most for comfort?
                </p>
                <div className="flex flex-wrap gap-2">
                  {comfortOptions.map((option) => {
                    const selected = prefs.comfortPriorities?.includes(option);
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() =>
                          toggleArr("comfortPriorities", option)
                        }
                        className={cn(
                          "rounded-full px-3.5 py-2 text-[11px] font-sans transition-colors",
                          selected
                            ? "bg-emerald-light text-emerald font-medium"
                            : "bg-ivory text-stone font-light"
                        )}
                        style={{ border: cardBorder }}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-[12px] font-sans font-light text-stone mb-3">
                  Fabrics you love
                </p>
                <div className="flex flex-wrap gap-2">
                  {fabricOptions.map((fabric) => {
                    const selected = prefs.preferredFabrics?.includes(fabric);
                    return (
                      <button
                        key={fabric}
                        type="button"
                        onClick={() => toggleArr("preferredFabrics", fabric)}
                        className={cn(
                          "rounded-full px-3.5 py-2 text-[11px] font-sans transition-colors",
                          selected
                            ? "bg-emerald-light text-emerald font-medium"
                            : "bg-ivory text-stone font-light"
                        )}
                        style={{ border: cardBorder }}
                      >
                        {fabric}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-[12px] font-sans font-light text-stone mb-3">
                  Fabrics to avoid
                </p>
                <div className="flex flex-wrap gap-2">
                  {fabricOptions.map((fabric) => {
                    const selected = prefs.avoidFabrics?.includes(fabric);
                    return (
                      <button
                        key={fabric}
                        type="button"
                        onClick={() => toggleArr("avoidFabrics", fabric)}
                        className={cn(
                          "rounded-full px-3.5 py-2 text-[11px] font-sans transition-colors",
                          selected
                            ? "bg-ruby-light text-ruby font-medium"
                            : "bg-ivory text-stone font-light"
                        )}
                        style={{ border: cardBorder }}
                      >
                        {fabric}
                      </button>
                    );
                  })}
                </div>
              </div>

              {navigation}
            </div>
          </div>
        )}

        {step === 8 && (
          <div>
            <h1 className="font-serif italic text-[32px] text-obsidian leading-tight mb-2">
              Your style profile is ready
            </h1>
            <p className="text-[13px] font-sans font-light text-stone mb-8">
              Here is what StyleQuest learned about you
            </p>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="rounded-xl bg-emerald-light p-5">
                <Sparkles className="h-5 w-5 text-emerald mb-4" />
                <p className="text-[10px] font-sans font-medium uppercase tracking-[0.1em] text-stone">
                  Style archetype
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {prefs.styleArchetypes?.map((value) => (
                    <span
                      key={value}
                      className="rounded-full bg-white/70 px-2.5 py-1 text-[10px] font-sans font-medium text-emerald"
                    >
                      {styles.find((style) => style.value === value)?.label ||
                        value}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-sapphire-light p-5">
                <Target className="h-5 w-5 text-sapphire mb-4" />
                <p className="text-[10px] font-sans font-medium uppercase tracking-[0.1em] text-stone">
                  Style goals
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {prefs.styleGoals?.map((value) => (
                    <span
                      key={value}
                      className="rounded-full bg-white/70 px-2.5 py-1 text-[10px] font-sans font-medium text-sapphire"
                    >
                      {styleGoals.find((goal) => goal.value === value)?.label ||
                        value}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-teal-light p-5">
                <MapPin className="h-5 w-5 text-teal mb-4" />
                <p className="text-[10px] font-sans font-medium uppercase tracking-[0.1em] text-stone">
                  Your context
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-full bg-white/70 px-2.5 py-1 text-[10px] font-sans font-medium text-teal">
                    {prefs.location}
                  </span>
                  <span className="rounded-full bg-white/70 px-2.5 py-1 text-[10px] font-sans font-medium text-teal">
                    {itemBudgets.find((item) => item.value === prefs.budget)
                      ?.label || prefs.budget}
                  </span>
                </div>
              </div>

              <div
                className="rounded-xl bg-ivory p-5"
                style={{ border: cardBorder }}
              >
                <User className="h-5 w-5 text-stone mb-4" />
                <p className="text-[10px] font-sans font-medium uppercase tracking-[0.1em] text-stone">
                  Body profile
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-sans font-medium text-obsidian">
                    {bodyTypes.find((type) => type.value === prefs.bodyType)
                      ?.label || prefs.bodyType}
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-sans font-medium text-obsidian">
                    Size {prefs.size}
                  </span>
                </div>
              </div>
            </div>

            <div
              className="bg-sapphire-light rounded-xl p-4 flex gap-3 mb-8"
              style={{ border: "0.5px solid #1E56A0" }}
            >
              <Sparkles className="h-4 w-4 text-sapphire flex-shrink-0 mt-0.5" />
              <p className="text-[12px] font-sans font-light text-sapphire leading-relaxed">
                StyleQuest AI is ready to create personalised outfit suggestions
                using all of this information
              </p>
            </div>

            {completionError && (
              <div className="mb-4 flex items-start gap-2 rounded-lg bg-ruby-light px-3.5 py-3">
                <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-ruby" />
                <p className="text-[11px] font-sans font-light leading-relaxed text-ruby">
                  {completionError}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={goBack}
              className="mb-3 flex h-10 items-center gap-2 text-[12px] font-sans font-light text-stone transition-colors hover:text-obsidian"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
            <button
              type="button"
              onClick={handleComplete}
              disabled={submitting}
              className={cn(
                primaryBtn,
                "flex w-full items-center justify-center gap-2"
              )}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving your profile
                </>
              ) : (
                <>
                  Enter StyleQuest
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
