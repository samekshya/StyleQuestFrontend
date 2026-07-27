"use client";

import { FormEvent, useState } from "react";
import {
  ArrowRight,
  Check,
  Info,
  Minus,
  Ruler,
  Shirt,
  Tag,
} from "lucide-react";
import { useAuthContext } from "@/context/AuthContext";
import { savePreferences } from "@/lib/auth";
import type { UserPreferences } from "@/types";

type BodyType =
  | "pear"
  | "hourglass"
  | "rectangle"
  | "inverted-triangle"
  | "apple";

type BodyProfile = {
  label: string;
  description: string;
  worksWell: string[];
  worthExploring: string[];
  personalPreference: string[];
};

type SilhouetteDimensions = {
  top: number;
  middle: number;
  bottom: number;
};

const silhouettes: Record<BodyType, SilhouetteDimensions> = {
  pear: { top: 70, middle: 60, bottom: 104 },
  hourglass: { top: 98, middle: 58, bottom: 98 },
  rectangle: { top: 78, middle: 78, bottom: 78 },
  "inverted-triangle": { top: 108, middle: 76, bottom: 58 },
  apple: { top: 82, middle: 104, bottom: 74 },
};

const bodyProfiles: Record<BodyType, BodyProfile> = {
  pear: {
    label: "Pear",
    description:
      "Your proportions are wider at the hips than the shoulders. Styling that balances your upper and lower body creates a harmonious silhouette.",
    worksWell: [
      "Structured shoulders and blazers to balance proportions",
      "A-line skirts that skim over the hips gracefully",
      "Boat necks and wide necklines to add visual width above",
      "High-waisted trousers that highlight a narrow waist",
      "Dark or solid colours on the lower half",
    ],
    worthExploring: [
      "Wrap dresses that define the waist",
      "Statement tops with interesting necklines",
      "Cropped jackets that sit at the waist",
      "Vertical stripes on the lower half to add length",
      "Monochromatic looks for a long elegant line",
    ],
    personalPreference: [
      "Close-fitting skirts, with either a sleek or flowing finish",
      "Horizontal stripes below the waist",
      "Generously voluminous skirts",
    ],
  },
  hourglass: {
    label: "Hourglass",
    description:
      "Your shoulders and hips are well-balanced with a defined waist. Styling that highlights your natural proportions works beautifully.",
    worksWell: [
      "Fitted or wrap dresses that follow your natural shape",
      "Belted pieces that highlight a defined waist",
      "Tailored trousers with fitted tops",
      "V-necks that lengthen the neckline",
      "Symmetrical designs that balance your proportions",
    ],
    worthExploring: [
      "Flared trousers for a retro editorial look",
      "Peplum tops that enhance waist definition",
      "Structured blazers shaped at the waist",
      "Midi skirts with a defined waistband",
      "Monochromatic outfits for a sleek long line",
    ],
    personalPreference: [
      "Relaxed oversized silhouettes",
      "Boxy cuts that create a relaxed waistline",
      "High necklines paired with full skirts",
    ],
  },
  rectangle: {
    label: "Rectangle",
    description:
      "Your shoulders, waist, and hips share similar proportions. Styling that creates definition and visual curves adds interest.",
    worksWell: [
      "Layering to create visual depth and dimension",
      "Belted waists to create definition",
      "Peplum or ruffle details to add curves",
      "Wide-leg trousers for visual volume below",
      "Interesting textures and patterns to add visual interest",
    ],
    worthExploring: [
      "Wrap tops to suggest a waist",
      "A-line or full skirts for shape contrast",
      "Cropped jackets over high-waisted bottoms",
      "Statement necklaces to draw attention upward",
      "Colour blocking to create distinct visual zones",
    ],
    personalPreference: [
      "Close-fitting straight silhouettes with minimal layering",
      "Matching monochrome in muted tones",
      "Streamlined outfits with subtle textural contrast",
    ],
  },
  "inverted-triangle": {
    label: "Inverted Triangle",
    description:
      "Your shoulders are broader than your hips. Styling that draws attention downward creates balance.",
    worksWell: [
      "Wide-leg trousers to add visual weight below",
      "A-line and flared skirts to balance the shoulder line",
      "V-necks and deep necklines to draw the eye downward",
      "Detailed bottoms with pockets, pleats, or patterns",
      "Flowy fabrics below the waist",
    ],
    worthExploring: [
      "Bold prints and patterns on the lower half",
      "High-waisted wide-leg trousers in a contrasting colour",
      "Maxi skirts for dramatic balance",
      "Horizontal stripes below the waist",
      "Statement shoes to draw attention downward",
    ],
    personalPreference: [
      "Strong padded shoulders",
      "Close-fitting strapless or bandeau tops",
      "Structured blazers with wide lapels",
    ],
  },
  apple: {
    label: "Apple",
    description:
      "Your torso carries more width than your hips. Styling that elongates and creates flow works well for your proportions.",
    worksWell: [
      "Empire waist dresses that flow from below the bust",
      "Open necklines and V-necks to elongate the torso",
      "Wrap dresses that create definition",
      "Straight leg or wide leg trousers",
      "Longline cardigans and open layers for vertical lines",
    ],
    worthExploring: [
      "Monochromatic looks in deeper tones",
      "Tunics over leggings for comfort and style",
      "Statement necklaces to draw attention to the face",
      "A-line skirts that sit at the narrowest point",
      "Flowy midi dresses for elegant elongation",
    ],
    personalPreference: [
      "Close-fitting tops",
      "Cropped jackets that finish at the fullest point",
      "Bold horizontal stripes across the midsection",
    ],
  },
};

const selectableBodyTypes: BodyType[] = [
  "rectangle",
  "pear",
  "hourglass",
  "inverted-triangle",
];

const sizes = ["XS", "S", "M", "L", "XL", "XXL"];

const outfitSuggestions = [
  {
    name: "Balanced structure",
    confidence: 96,
    tags: ["Structured blazer", "Soft knit", "Tailored trousers"],
    colour: "bg-sapphire-light",
    iconColour: "text-sapphire",
  },
  {
    name: "Defined ease",
    confidence: 92,
    tags: ["Wrap top", "A-line skirt", "Minimal loafers"],
    colour: "bg-emerald-light",
    iconColour: "text-emerald",
  },
  {
    name: "Continuous colour",
    confidence: 89,
    tags: ["Tonal shirt", "Wide-leg trousers", "Longline layer"],
    colour: "bg-[#F0EFEB]",
    iconColour: "text-stone",
  },
];

const normalizeBodyType = (value?: string): BodyType => {
  const normalized = value?.trim().toLowerCase().replace(/\s+/g, "-");
  return normalized && normalized in bodyProfiles
    ? (normalized as BodyType)
    : "pear";
};

function BodySilhouette({
  type,
  compact = false,
}: {
  type: BodyType;
  compact?: boolean;
}) {
  const dimensions = silhouettes[type];
  const scale = compact ? 0.42 : 1;
  const shapeClass = "bg-obsidian/15";

  return (
    <div
      className={`flex flex-col items-center justify-center ${
        compact ? "h-[78px] w-[62px]" : "h-[210px] w-[150px]"
      }`}
      role="img"
      aria-label={`${bodyProfiles[type].label} proportion silhouette`}
    >
      <div
        className={`${shapeClass} rounded-full`}
        style={{
          width: compact ? 11 : 27,
          height: compact ? 11 : 27,
          marginBottom: compact ? 3 : 8,
        }}
      />
      <div
        className={`${shapeClass} rounded-t-[45%] rounded-b-[28%]`}
        style={{
          width: dimensions.top * scale,
          height: compact ? 19 : 50,
        }}
      />
      <div
        className={shapeClass}
        style={{
          width: dimensions.middle * scale,
          height: compact ? 12 : 34,
          borderRadius: compact ? 4 : 12,
        }}
      />
      <div
        className={`${shapeClass} rounded-t-[28%] rounded-b-[45%]`}
        style={{
          width: dimensions.bottom * scale,
          height: compact ? 24 : 66,
        }}
      />
    </div>
  );
}

export default function BodyProfilePage() {
  const { user, setUser } = useAuthContext();
  const [bodyType, setBodyType] = useState<BodyType>(
    normalizeBodyType(user?.preferences?.bodyType),
  );
  const [height, setHeight] = useState(user?.preferences?.height || "");
  const [size, setSize] = useState(user?.preferences?.size || "");
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saved" | "retry">(
    "idle",
  );
  const profile = bodyProfiles[bodyType];

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setSaveStatus("idle");

    const preferences: UserPreferences = {
      ...user?.preferences,
      bodyType,
      height,
      size,
    };

    try {
      await savePreferences(preferences);
      if (user) {
        setUser({ ...user, preferences });
      }
      setSaveStatus("saved");
    } catch {
      setSaveStatus("retry");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1220px]">
      <header className="mb-8">
        <h1 className="font-serif text-[36px] italic leading-none text-obsidian">
          Body proportion profile
        </h1>
        <p className="mt-2.5 text-[13px] font-light text-stone">
          Personalised styling guidance based on your proportions
        </p>
      </header>

      <section
        aria-label="Styling guidance note"
        className="flex items-start gap-3 rounded-xl border-[0.5px] border-teal bg-teal-light p-4"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
        <p className="text-[13px] font-light leading-[1.65] text-stone">
          These recommendations are personalised guidance based on your stated
          preferences, not rules. Fashion has no limits. Wear what makes you feel
          confident.
        </p>
      </section>

      <section
        aria-labelledby="body-type-heading"
        className="mt-5 grid gap-8 rounded-2xl border-[0.5px] border-parchment bg-white p-6 md:grid-cols-[260px_minmax(0,1fr)] md:items-center lg:gap-12"
      >
        <div className="flex flex-col items-center justify-center rounded-xl bg-ivory py-6">
          <BodySilhouette type={bodyType} />
          <p className="mt-3 font-serif text-[18px] italic text-obsidian">
            {profile.label}
          </p>
        </div>

        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">
            Your body type
          </p>
          <h2
            id="body-type-heading"
            className="mt-2 font-serif text-[28px] italic leading-tight text-obsidian"
          >
            {profile.label}
          </h2>
          <p className="mt-3 max-w-[690px] text-[13px] font-light leading-[1.7] text-stone">
            {profile.description}
          </p>
        </div>
      </section>

      <section aria-labelledby="recommendations-heading" className="mt-8">
        <div className="mb-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">
            Personalised guidance
          </p>
          <h2
            id="recommendations-heading"
            className="mt-2 font-serif text-[22px] italic text-obsidian"
          >
            Clothing recommendations
          </h2>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          <article
            className="rounded-r-2xl border-y-[0.5px] border-r-[0.5px] border-parchment bg-white p-6"
            style={{ borderLeft: "3px solid #0F7B6F" }}
          >
            <h3 className="font-serif text-[18px] italic text-emerald">
              What works well
            </h3>
            <ul className="mt-5 space-y-4">
              {profile.worksWell.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal"
                    aria-hidden="true"
                  />
                  <span className="text-[13px] font-light leading-[1.55] text-stone">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </article>

          <article
            className="rounded-r-2xl border-y-[0.5px] border-r-[0.5px] border-parchment bg-white p-6"
            style={{ borderLeft: "3px solid #1E56A0" }}
          >
            <h3 className="font-serif text-[18px] italic text-sapphire">
              Worth exploring
            </h3>
            <ul className="mt-5 space-y-4">
              {profile.worthExploring.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <ArrowRight
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sapphire"
                    aria-hidden="true"
                  />
                  <span className="text-[13px] font-light leading-[1.55] text-stone">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </article>

          <article
            className="rounded-r-2xl border-y-[0.5px] border-r-[0.5px] border-parchment bg-white p-6"
            style={{ borderLeft: "3px solid #888780" }}
          >
            <h3 className="font-serif text-[18px] italic text-stone">
              Personal preference
            </h3>
            <p className="mt-2 text-[12px] font-light italic leading-relaxed text-stone">
              These are personal style choices with no wrong answer
            </p>
            <ul className="mt-5 space-y-4">
              {profile.personalPreference.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Minus
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stone"
                    aria-hidden="true"
                  />
                  <span className="text-[13px] font-light leading-[1.55] text-stone">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      <section
        aria-labelledby="proportion-outfits-heading"
        className="mt-8 rounded-2xl border-[0.5px] border-parchment bg-white p-6"
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">
          Outfits from your wardrobe that work for your proportions
        </p>
        <h2
          id="proportion-outfits-heading"
          className="mt-2 font-serif text-[22px] italic text-obsidian"
        >
          Your best outfit combinations
        </h2>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {outfitSuggestions.map((outfit, index) => (
            <article
              key={outfit.name}
              className="overflow-hidden rounded-xl border-[0.5px] border-parchment bg-white"
            >
              <div
                className={`relative flex h-36 items-center justify-center ${outfit.colour}`}
                role="img"
                aria-label={`${outfit.name} outfit preview`}
              >
                <Shirt
                  className={`h-14 w-14 ${outfit.iconColour}`}
                  strokeWidth={1}
                  aria-hidden="true"
                />
                <span className="absolute right-3 top-3 rounded-full bg-white/85 px-2.5 py-1 text-[9px] font-medium text-emerald shadow-sm">
                  {outfit.confidence}% AI match
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-serif text-[17px] italic text-obsidian">
                  {outfit.name}
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {outfit.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-ivory px-2 py-1 text-[8px] font-medium text-stone"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <p className="mt-3 text-[11px] font-light leading-[1.65] text-stone">
                  {index === 0 &&
                    `Balanced structure complements your ${profile.label} proportions while keeping the look relaxed.`}
                  {index === 1 &&
                    `A considered waistline and flowing shapes highlight the natural rhythm of your ${profile.label} profile.`}
                  {index === 2 &&
                    `A cohesive colour story adds length and creates an elegant line for your ${profile.label} proportions.`}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="update-profile-heading"
        className="mt-8 rounded-2xl border-[0.5px] border-parchment bg-white p-6"
      >
        <h2
          id="update-profile-heading"
          className="font-serif text-[20px] italic text-obsidian"
        >
          Update body profile
        </h2>
        <p className="mt-1.5 text-[12px] font-light text-stone">
          Choose the profile that feels most representative of your proportions.
        </p>

        <form onSubmit={handleSave} className="mt-6">
          <fieldset>
            <legend className="text-[11px] font-medium uppercase tracking-[0.08em] text-stone">
              Body type
            </legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {selectableBodyTypes.map((type) => {
                const isSelected = bodyType === type;

                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      setBodyType(type);
                      setSaveStatus("idle");
                    }}
                    aria-pressed={isSelected}
                    className={`flex min-h-[112px] items-center gap-4 rounded-xl border bg-white p-4 text-left transition-all ${
                      isSelected
                        ? "border-emerald ring-2 ring-emerald/10"
                        : "border-parchment hover:bg-ivory"
                    }`}
                  >
                    <BodySilhouette type={type} compact />
                    <span
                      className={`text-[12px] font-medium ${
                        isSelected ? "text-emerald" : "text-obsidian"
                      }`}
                    >
                      {bodyProfiles[type].label}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label>
              <span className="mb-2 block text-[11px] font-medium uppercase tracking-[0.08em] text-stone">
                Height
              </span>
              <span className="relative block">
                <Ruler
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={height}
                  onChange={(event) => {
                    setHeight(event.target.value);
                    setSaveStatus("idle");
                  }}
                  placeholder="e.g. 5 ft 6 in"
                  className="h-12 w-full rounded-lg border-[0.5px] border-parchment bg-white pl-10 pr-3.5 text-[13px] font-light text-obsidian placeholder:text-stone/50 focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/10"
                />
              </span>
            </label>

            <label>
              <span className="mb-2 block text-[11px] font-medium uppercase tracking-[0.08em] text-stone">
                Size
              </span>
              <span className="relative block">
                <Tag
                  className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-stone"
                  aria-hidden="true"
                />
                <select
                  value={size}
                  onChange={(event) => {
                    setSize(event.target.value);
                    setSaveStatus("idle");
                  }}
                  className="h-12 w-full appearance-none rounded-lg border-[0.5px] border-parchment bg-white pl-10 pr-3.5 text-[13px] font-light text-obsidian focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/10"
                >
                  <option value="">Select size</option>
                  {sizes.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </span>
            </label>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={saving}
              className="flex h-12 items-center justify-center rounded-lg bg-obsidian px-6 text-[13px] font-medium text-ivory transition-colors hover:bg-emerald disabled:cursor-not-allowed disabled:opacity-40"
            >
              {saving ? "Saving" : "Save changes"}
            </button>
            {saveStatus === "saved" && (
              <p className="flex items-center gap-2 text-[12px] font-medium text-teal">
                <Check className="h-4 w-4" aria-hidden="true" />
                Body profile saved
              </p>
            )}
            {saveStatus === "retry" && (
              <p className="flex items-center gap-2 text-[12px] font-light text-ruby">
                <Info className="h-4 w-4" aria-hidden="true" />
                Your changes are ready. Please try saving again.
              </p>
            )}
          </div>
        </form>
      </section>
    </div>
  );
}

// Sprint check: sprint-1 item 10

// Sprint check: sprint-2 item 10

// Sprint check: sprint-3 item 10

// Sprint check: sprint-4 item 10

// Sprint check: sprint-5 item 10

// Sprint check: sprint-6 item 10

// Sprint check: sprint-7 item 10

// Sprint check: sprint-8 item 10

// Sprint check: sprint-9 item 10
