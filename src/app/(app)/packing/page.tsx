"use client";

import { FormEvent, useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ArrowUp,
  Award,
  Briefcase,
  Calendar,
  Check,
  ChevronDown,
  Coffee,
  Copy,
  Dumbbell,
  Info,
  Luggage,
  MapPin,
  Moon,
  Package,
  Save,
  Sparkles,
  Sun,
} from "lucide-react";
import { useWardrobe } from "@/hooks/useWardrobe";
import type { WardrobeItem } from "@/types";

type OccasionOption = {
  label: string;
  icon: LucideIcon;
};

type PackingItem = {
  name: string;
  category: string;
};

type PackingCategory = {
  id: string;
  title: string;
  items: PackingItem[];
};

type TripPlan = {
  destination: string;
  fromDate: string;
  toDate: string;
  occasions: string[];
  climate: string;
};

const occasionOptions: OccasionOption[] = [
  { label: "Work meetings", icon: Briefcase },
  { label: "Casual days", icon: Coffee },
  { label: "Evenings out", icon: Moon },
  { label: "Active days", icon: Dumbbell },
  { label: "Formal events", icon: Award },
  { label: "Beach or pool", icon: Sun },
];

const climateOptions = [
  "Warm and sunny",
  "Cool and cloudy",
  "Cold",
  "Tropical",
  "Mixed",
];

const packingCategories: PackingCategory[] = [
  {
    id: "tops",
    title: "Tops",
    items: [
      { name: "White formal shirt", category: "Formal top" },
      { name: "Blue casual t-shirt", category: "Casual top" },
      { name: "Grey knit sweater", category: "Knitwear" },
      { name: "Black blouse", category: "Evening top" },
    ],
  },
  {
    id: "bottoms",
    title: "Bottoms",
    items: [
      { name: "Navy trousers", category: "Formal bottom" },
      { name: "Dark jeans", category: "Casual bottom" },
      { name: "Smart chinos", category: "Smart casual" },
    ],
  },
  {
    id: "shoes",
    title: "Shoes",
    items: [
      { name: "Black formal shoes", category: "Formal shoes" },
      { name: "White sneakers", category: "Casual shoes" },
    ],
  },
  {
    id: "outerwear",
    title: "Outerwear",
    items: [{ name: "Grey blazer", category: "Blazer" }],
  },
  {
    id: "accessories",
    title: "Accessories",
    items: [
      { name: "Black leather belt", category: "Belt" },
      { name: "Classic watch", category: "Watch" },
    ],
  },
];

const initialTrip: TripPlan = {
  destination: "Paris, France",
  fromDate: "2026-06-15",
  toDate: "2026-06-20",
  occasions: ["Work meetings", "Casual days", "Evenings out"],
  climate: "Warm and sunny",
};

const getTripDuration = (fromDate: string, toDate: string) => {
  if (!fromDate || !toDate) return 0;

  const start = new Date(`${fromDate}T00:00:00Z`);
  const end = new Date(`${toDate}T00:00:00Z`);
  const duration = Math.round((end.getTime() - start.getTime()) / 86400000);
  return Math.max(duration, 0);
};

const formatTripDate = (date: string) =>
  new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
  }).format(new Date(`${date}T00:00:00`));

const getClimateSummary = (climate: string) => {
  if (climate === "Warm and sunny") return "Warm climate";
  if (climate === "Cool and cloudy") return "Cool climate";
  return `${climate} climate`;
};

/** Maps a packing section (tops/bottoms/...) to the WardrobeItem.category values used
 * by the real wardrobe (see wardrobe/page.tsx's `categories` list). */
const WARDROBE_CATEGORY_BY_SECTION: Record<string, string> = {
  tops: "top",
  bottoms: "bottom",
  shoes: "shoes",
  outerwear: "outerwear",
  accessories: "accessory",
};

const GENERIC_KEYWORDS = new Set([
  "top",
  "bottom",
  "bottoms",
  "shoe",
  "shoes",
  "wear",
  "casual",
  "formal",
  "evening",
  "smart",
  "knitwear",
]);

const getKeywords = (text: string) =>
  text
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((word) => word.length > 2 && !GENERIC_KEYWORDS.has(word));

/** Finds the real wardrobe item that best matches a curated packing suggestion, so the
 * packing list can show an actual photo of something the user owns instead of a generic
 * glyph. Matches on category first, then on shared keywords (garment type, colour). */
const findMatchingWardrobeItem = (
  item: PackingItem,
  sectionId: string,
  wardrobeItems: WardrobeItem[],
): WardrobeItem | undefined => {
  const wardrobeCategory = WARDROBE_CATEGORY_BY_SECTION[sectionId];
  const candidates = wardrobeItems.filter(
    (candidate) => candidate.category.toLowerCase() === wardrobeCategory,
  );
  if (candidates.length === 0) return undefined;

  const keywords = getKeywords(`${item.name} ${item.category}`);
  if (keywords.length === 0) return undefined;

  let bestMatch: WardrobeItem | undefined;
  let bestScore = 0;
  for (const candidate of candidates) {
    const candidateKeywords = getKeywords(
      `${candidate.name} ${candidate.colour ?? ""}`,
    );
    const score = keywords.filter((word) =>
      candidateKeywords.includes(word),
    ).length;
    if (score > bestScore) {
      bestScore = score;
      bestMatch = candidate;
    }
  }
  return bestMatch;
};

export default function PackingAssistantPage() {
  const { items: wardrobeItems } = useWardrobe();
  const [destination, setDestination] = useState(initialTrip.destination);
  const [fromDate, setFromDate] = useState(initialTrip.fromDate);
  const [toDate, setToDate] = useState(initialTrip.toDate);
  const [selectedOccasions, setSelectedOccasions] = useState<string[]>(
    initialTrip.occasions,
  );
  const [climate, setClimate] = useState(initialTrip.climate);
  const [trip, setTrip] = useState<TripPlan | null>(initialTrip);
  const [openCategories, setOpenCategories] = useState<Set<string>>(
    new Set(packingCategories.map((category) => category.id)),
  );
  const [packedItems, setPackedItems] = useState<Set<string>>(new Set());
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const duration = getTripDuration(fromDate, toDate);
  const hasTripDetails =
    destination.trim().length > 0 &&
    fromDate.length > 0 &&
    toDate.length > 0 &&
    selectedOccasions.length > 0;

  const totalItems = useMemo(
    () =>
      packingCategories.reduce(
        (total, category) => total + category.items.length,
        0,
      ),
    [],
  );

  const itemImageByName = useMemo(() => {
    const map = new Map<string, string>();
    for (const category of packingCategories) {
      for (const item of category.items) {
        const match = findMatchingWardrobeItem(
          item,
          category.id,
          wardrobeItems,
        );
        if (match?.imageUrl) {
          map.set(item.name, match.imageUrl);
        }
      }
    }
    return map;
  }, [wardrobeItems]);

  const toggleOccasion = (label: string) => {
    setSelectedOccasions((current) =>
      current.includes(label)
        ? current.filter((occasion) => occasion !== label)
        : [...current, label],
    );
  };

  const toggleCategory = (categoryId: string) => {
    setOpenCategories((current) => {
      const next = new Set(current);
      if (next.has(categoryId)) next.delete(categoryId);
      else next.add(categoryId);
      return next;
    });
  };

  const togglePackedItem = (itemName: string) => {
    setPackedItems((current) => {
      const next = new Set(current);
      if (next.has(itemName)) next.delete(itemName);
      else next.add(itemName);
      return next;
    });
  };

  const handleGenerate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!hasTripDetails) return;

    setTrip({
      destination: destination.trim(),
      fromDate,
      toDate,
      occasions: selectedOccasions,
      climate,
    });
    setPackedItems(new Set());
    setCopied(false);
    setSaved(false);
  };

  const getPackingListText = () => {
    if (!trip) return "";

    const sections = packingCategories.map((category) => {
      const items = category.items
        .map((item) => `- ${item.name} (${item.category})`)
        .join("\n");
      return `${category.title}\n${items}`;
    });

    return [
      `StyleQuest packing list for ${trip.destination}`,
      `${getTripDuration(trip.fromDate, trip.toDate)} days, ${formatTripDate(
        trip.fromDate,
      )} to ${formatTripDate(trip.toDate)}`,
      "",
      ...sections,
    ].join("\n\n");
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getPackingListText());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleSave = () => {
    if (!trip) return;

    window.localStorage.setItem(
      "stylequest-packing-list",
      JSON.stringify({
        trip,
        packedItems: Array.from(packedItems),
        savedAt: new Date().toISOString(),
      }),
    );
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  const handleStartOver = () => {
    setDestination("");
    setFromDate("");
    setToDate("");
    setSelectedOccasions([]);
    setClimate(climateOptions[0]);
    setTrip(null);
    setPackedItems(new Set());
    setCopied(false);
    setSaved(false);
  };

  return (
    <div className="mx-auto max-w-[1260px]">
      <header className="mb-8">
        <h1 className="font-serif text-[36px] italic leading-none text-obsidian">
          Packing assistant
        </h1>
        <p className="mt-2.5 text-[13px] font-light text-stone">
          Create a minimal packing list from your wardrobe
        </p>
      </header>

      <div className="grid items-start gap-7 lg:grid-cols-[380px_minmax(0,1fr)]">
        <aside>
          <section
            aria-labelledby="plan-trip-heading"
            className="rounded-2xl border-[0.5px] border-parchment bg-white p-6"
          >
            <h2
              id="plan-trip-heading"
              className="font-serif text-[20px] italic text-obsidian"
            >
              Plan your trip
            </h2>

            <form className="mt-5 space-y-5" onSubmit={handleGenerate}>
              <label className="block">
                <span className="mb-2 block text-[11px] font-medium uppercase tracking-[0.08em] text-stone">
                  Destination
                </span>
                <span className="relative block">
                  <MapPin
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={destination}
                    onChange={(event) => setDestination(event.target.value)}
                    placeholder="Where are you going?"
                    required
                    className="h-12 w-full rounded-lg border-[0.5px] border-parchment bg-white pl-10 pr-3.5 text-[13px] font-light text-obsidian placeholder:text-stone/50 focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/10"
                  />
                </span>
              </label>

              <fieldset>
                <legend className="mb-2 text-[11px] font-medium uppercase tracking-[0.08em] text-stone">
                  Duration
                </legend>
                <div className="grid grid-cols-2 gap-3">
                  <label>
                    <span className="mb-1.5 block text-[10px] font-light text-stone">
                      From
                    </span>
                    <span className="relative block">
                      <Calendar
                        className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone"
                        aria-hidden="true"
                      />
                      <input
                        type="date"
                        value={fromDate}
                        onChange={(event) => setFromDate(event.target.value)}
                        required
                        className="h-11 w-full rounded-lg border-[0.5px] border-parchment bg-white pl-9 pr-2 text-[11px] font-light text-obsidian focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/10"
                      />
                    </span>
                  </label>
                  <label>
                    <span className="mb-1.5 block text-[10px] font-light text-stone">
                      To
                    </span>
                    <span className="relative block">
                      <Calendar
                        className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone"
                        aria-hidden="true"
                      />
                      <input
                        type="date"
                        value={toDate}
                        min={fromDate}
                        onChange={(event) => setToDate(event.target.value)}
                        required
                        className="h-11 w-full rounded-lg border-[0.5px] border-parchment bg-white pl-9 pr-2 text-[11px] font-light text-obsidian focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/10"
                      />
                    </span>
                  </label>
                </div>
              </fieldset>

              <fieldset>
                <legend className="mb-2 text-[11px] font-medium uppercase tracking-[0.08em] text-stone">
                  Trip occasions
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  {occasionOptions.map((option) => {
                    const Icon = option.icon;
                    const isSelected = selectedOccasions.includes(option.label);

                    return (
                      <label
                        key={option.label}
                        className={`relative flex min-h-[64px] cursor-pointer items-center gap-2.5 rounded-lg border-y-[0.5px] border-r-[0.5px] px-3 py-2.5 transition-colors ${
                          isSelected
                            ? "border-y-emerald/30 border-r-emerald/30 bg-emerald-light text-emerald"
                            : "border-parchment bg-white text-stone hover:bg-ivory"
                        }`}
                        style={{
                          borderLeft: isSelected
                            ? "3px solid #0F7B6F"
                            : "0.5px solid #E5E3DC",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleOccasion(option.label)}
                          className="sr-only"
                        />
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="text-[10px] font-medium leading-snug">
                          {option.label}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <label className="block">
                <span className="mb-2 block text-[11px] font-medium uppercase tracking-[0.08em] text-stone">
                  Climate
                </span>
                <span className="relative block">
                  <Sun
                    className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-stone"
                    aria-hidden="true"
                  />
                  <select
                    value={climate}
                    onChange={(event) => setClimate(event.target.value)}
                    className="h-12 w-full appearance-none rounded-lg border-[0.5px] border-parchment bg-white pl-10 pr-3.5 text-[13px] font-light text-obsidian focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/10"
                  >
                    {climateOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </span>
              </label>

              {selectedOccasions.length === 0 && (
                <p className="text-[11px] font-light text-ruby">
                  Select at least one trip occasion
                </p>
              )}

              <button
                type="submit"
                disabled={!hasTripDetails}
                className="flex h-12 w-full items-center justify-center rounded-lg bg-obsidian px-5 text-[13px] font-medium text-ivory transition-colors hover:bg-emerald disabled:cursor-not-allowed disabled:opacity-40"
              >
                Generate packing list
              </button>
            </form>
          </section>

          {hasTripDetails && (
            <section aria-label="Trip summary" className="mt-4 grid grid-cols-3 gap-2">
              <div className="rounded-lg border-[0.5px] border-parchment bg-white px-2 py-3 text-center">
                <p className="font-serif text-[16px] italic text-obsidian">
                  {duration} days
                </p>
                <p className="mt-1 text-[9px] font-light text-stone">Duration</p>
              </div>
              <div className="rounded-lg border-[0.5px] border-parchment bg-white px-2 py-3 text-center">
                <p className="font-serif text-[16px] italic text-obsidian">
                  {selectedOccasions.length}
                </p>
                <p className="mt-1 text-[9px] font-light text-stone">Occasions</p>
              </div>
              <div className="rounded-lg border-[0.5px] border-parchment bg-white px-2 py-3 text-center">
                <p className="font-serif text-[14px] italic leading-tight text-obsidian">
                  {getClimateSummary(climate)}
                </p>
                <p className="mt-1 text-[9px] font-light text-stone">Forecast</p>
              </div>
            </section>
          )}
        </aside>

        <section aria-live="polite">
          {!trip ? (
            <div className="flex min-h-[560px] flex-col items-center justify-center rounded-2xl border-[0.5px] border-parchment bg-white px-6 text-center">
              <Luggage
                className="h-12 w-12 text-stone"
                strokeWidth={1}
                aria-hidden="true"
              />
              <h2 className="mt-5 font-serif text-[22px] italic text-stone">
                Plan your trip
              </h2>
              <p className="mt-2 max-w-[430px] text-[13px] font-light leading-relaxed text-stone">
                Fill in your trip details to get a personalised packing list from
                your wardrobe
              </p>
            </div>
          ) : (
            <>
              <section
                aria-labelledby="trip-heading"
                className="rounded-2xl border-[0.5px] border-parchment bg-white p-6"
              >
                <h2
                  id="trip-heading"
                  className="font-serif text-[26px] italic text-obsidian"
                >
                  {trip.destination}
                </h2>
                <p className="mt-1.5 text-[13px] font-light text-stone">
                  {getTripDuration(trip.fromDate, trip.toDate)} days,{" "}
                  {formatTripDate(trip.fromDate)} to {formatTripDate(trip.toDate)}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {trip.occasions.map((occasion) => (
                    <span
                      key={occasion}
                      className="rounded-full bg-emerald-light px-3 py-1.5 text-[10px] font-medium text-emerald"
                    >
                      {occasion}
                    </span>
                  ))}
                </div>

                <div className="mt-5 flex items-center gap-3 rounded-xl bg-sapphire px-4 py-3 text-white">
                  <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <p className="text-[12px] font-light leading-relaxed">
                    AI selected {totalItems} items from your 24 wardrobe items
                  </p>
                </div>
              </section>

              <section aria-label="Packing categories" className="mt-5 space-y-3">
                {packingCategories.map((category) => {
                  const isOpen = openCategories.has(category.id);
                  const contentId = `packing-category-${category.id}`;

                  return (
                    <article
                      key={category.id}
                      className="overflow-hidden rounded-xl border-[0.5px] border-parchment bg-white"
                    >
                      <h2>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={contentId}
                          onClick={() => toggleCategory(category.id)}
                          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald/30"
                        >
                          <span className="flex items-center gap-3">
                            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-light">
                              <ArrowUp
                                className="h-4 w-4 text-emerald"
                                aria-hidden="true"
                              />
                            </span>
                            <span className="font-serif text-[17px] italic text-obsidian">
                              {category.title} ({category.items.length}{" "}
                              {category.items.length === 1 ? "item" : "items"})
                            </span>
                          </span>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-stone transition-transform ${
                              isOpen ? "rotate-180" : ""
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      </h2>

                      <div
                        id={contentId}
                        className={`grid transition-[grid-template-rows] duration-200 ${
                          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                        }`}
                      >
                        <div className="overflow-hidden">
                          <ul className="border-t-[0.5px] border-parchment px-5">
                            {category.items.map((item) => {
                              const isPacked = packedItems.has(item.name);
                              const imageUrl = itemImageByName.get(item.name);

                              return (
                                <li
                                  key={item.name}
                                  className="flex items-center gap-3 border-b-[0.5px] border-parchment py-3 last:border-b-0"
                                >
                                  <button
                                    type="button"
                                    onClick={() => togglePackedItem(item.name)}
                                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                                      isPacked
                                        ? "border-emerald bg-emerald text-white"
                                        : "border-parchment bg-white"
                                    }`}
                                    role="checkbox"
                                    aria-checked={isPacked}
                                    aria-label={`Mark ${item.name} as ${
                                      isPacked ? "not packed" : "packed"
                                    }`}
                                  >
                                    {isPacked && (
                                      <Check
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                      />
                                    )}
                                  </button>
                                  <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-ivory">
                                    {imageUrl ? (
                                      <img
                                        src={imageUrl}
                                        alt={item.name}
                                        className="h-full w-full object-cover"
                                      />
                                    ) : (
                                      <Package
                                        className="h-4 w-4 text-stone"
                                        strokeWidth={1.5}
                                        aria-hidden="true"
                                      />
                                    )}
                                  </div>
                                  <span
                                    className={`min-w-0 flex-1 text-[13px] font-light ${
                                      isPacked
                                        ? "text-stone line-through"
                                        : "text-obsidian"
                                    }`}
                                  >
                                    {item.name}
                                  </span>
                                  <span className="hidden shrink-0 rounded-full bg-ivory px-2.5 py-1 text-[9px] font-medium text-stone sm:inline-flex">
                                    {item.category}
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </section>

              <section
                aria-labelledby="packing-tips-heading"
                className="mt-5 rounded-xl border-[0.5px] border-sapphire bg-sapphire-light p-5"
              >
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 text-sapphire" aria-hidden="true" />
                  <h2
                    id="packing-tips-heading"
                    className="text-[12px] font-medium uppercase tracking-[0.08em] text-sapphire"
                  >
                    Stylist tips for this trip
                  </h2>
                </div>

                <ul className="mt-4 space-y-3">
                  {[
                    "Your grey blazer works for both work meetings and evening outings. Pack it first.",
                    "The navy trousers pair with all 4 tops you are bringing. Maximises outfit combinations.",
                    "You have enough for 15 unique combinations from these 12 items.",
                  ].map((tip) => (
                    <li key={tip} className="flex items-start gap-2.5">
                      <Info
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stone"
                        aria-hidden="true"
                      />
                      <span className="text-[12px] font-light leading-relaxed text-stone">
                        {tip}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="flex h-11 items-center justify-center gap-2 rounded-lg border border-parchment bg-white px-5 text-[12px] font-medium text-obsidian transition-colors hover:border-emerald hover:text-emerald"
                >
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  {copied ? "Copied" : "Copy list"}
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="flex h-11 items-center justify-center gap-2 rounded-lg bg-obsidian px-5 text-[12px] font-medium text-ivory transition-colors hover:bg-emerald"
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  {saved ? "Saved" : "Save list"}
                </button>
                <button
                  type="button"
                  onClick={handleStartOver}
                  className="flex h-11 items-center justify-center px-4 text-[12px] font-medium text-ruby transition-colors hover:text-ruby/70 sm:ml-auto"
                >
                  Start over
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
