/**
 * Curated category/colour -> stock photo lookup for hypothetical items and outfits that
 * aren't backed by a real WardrobeItem (Shopping Assistant priority items, Calendar suggested
 * outfits). Every URL below was hand-picked from Pexels and visually checked to match its
 * category and colour — the same verification pass used for the seeded demo wardrobe
 * (see StyleQuestBackend/src/scripts/seedDemoData.ts). No live keyword-search API is used here:
 * an earlier attempt with LoremFlickr's keyword endpoint returned wrong and inappropriate
 * matches, so this is a small static table instead.
 */

export type ItemCategory = "top" | "bottom" | "shoes" | "outerwear" | "accessory";

type BroadColour =
  | "white"
  | "black"
  | "navy"
  | "grey"
  | "beige"
  | "camel"
  | "blue"
  | "gold"
  | "nude"
  | "denim";

const pexelsImage = (photoId: number): string =>
  `https://images.pexels.com/photos/${photoId}/pexels-photo-${photoId}.jpeg?auto=compress&cs=tinysrgb&w=600`;

/** Per category: a colour bucket -> photo, plus a "neutral" entry used when the text has no
 * recognisable colour word. IDs are reused from the seeded wardrobe's verified set where the
 * category/colour overlaps; a couple (grey cardigan) were added new for this table. */
const CATALOG: Record<ItemCategory, Partial<Record<BroadColour | "neutral", number>>> = {
  top: {
    white: 3023669, // White formal shirt
    blue: 16098661, // Blue casual t-shirt
    black: 5549383, // Black blouse
    grey: 30479375, // Grey knit sweater
    navy: 22441317, // Navy linen shirt
    neutral: 3023669,
  },
  bottom: {
    denim: 1598507, // Dark denim jeans
    black: 6217735, // Black formal trousers
    white: 4550974, // White wide-leg pants
    navy: 18897758, // Navy chinos
    beige: 26933556, // Beige linen skirt
    neutral: 6217735,
  },
  shoes: {
    white: 13536939, // White sneakers
    black: 26851201, // Black ankle boots
    nude: 18935118, // Nude heels
    grey: 27127396, // Grey loafers
    neutral: 26851201,
  },
  outerwear: {
    grey: 5712099, // Grey knit cardigan
    black: 28704834, // Black leather jacket
    camel: 14330778, // Camel trench coat
    beige: 14330778,
    neutral: 5712099,
  },
  accessory: {
    black: 31959215, // Black leather belt
    gold: 9955877, // Gold statement necklace
    neutral: 31959215,
  },
};

/** Absolute last resort if a category can't be resolved at all — should not normally trigger,
 * since inferCategory() always falls back to "top". */
const GLOBAL_FALLBACK = pexelsImage(3023669);

const COLOUR_KEYWORDS: [RegExp, BroadColour][] = [
  [/denim|\bjeans?\b/, "denim"],
  [/\bnavy\b/, "navy"],
  [/\bcamel\b|\btan\b/, "camel"],
  [/\bbeige\b/, "beige"],
  [/\bblack\b/, "black"],
  [/\bwhite\b|\bivory\b|\bcream\b/, "white"],
  [/\bgrey\b|\bgray\b/, "grey"],
  [/\bgold(en)?\b/, "gold"],
  [/\bnude\b/, "nude"],
  [/\bblue\b/, "blue"],
];

const CATEGORY_KEYWORDS: [RegExp, ItemCategory][] = [
  [/\bboots?\b|\bsneakers?\b|\bloafers?\b|\bheels?\b|\btrainers?\b|\bshoes?\b|\bsandals?\b|\bflats?\b/, "shoes"],
  [/\btrousers?\b|\bpants?\b|\bchinos?\b|\bjeans?\b|\bskirts?\b|\bshorts?\b/, "bottom"],
  [/\bjackets?\b|\bcoats?\b|\bblazers?\b|\bcardigans?\b|\btrench\b|\bparkas?\b/, "outerwear"],
  [/\bbelts?\b|\bnecklaces?\b|\bscarves?\b|\bbags?\b|\bjewell?ery\b|\bhats?\b|\bties?\b|\bwatch(es)?\b/, "accessory"],
  // Checked last so "overshirt" (no dedicated outerwear entry) still lands on the shirt bucket.
  [/\bshirts?\b|\bblouses?\b|\btees?\b|\bt-?shirts?\b|\btops?\b|\bsweaters?\b|\bknits?\b|\bjumpers?\b/, "top"],
];

const extractColour = (text: string): BroadColour | undefined => {
  const lower = text.toLowerCase();
  const match = COLOUR_KEYWORDS.find(([pattern]) => pattern.test(lower));
  return match?.[1];
};

const inferCategory = (text: string): ItemCategory => {
  const lower = text.toLowerCase();
  const match = CATEGORY_KEYWORDS.find(([pattern]) => pattern.test(lower));
  return match?.[1] ?? "top";
};

/**
 * Resolves a stock photo for a hypothetical item/outfit from free text (e.g. "Grey cardigan",
 * "Navy overshirt") and an optional category hint when the caller already knows it structurally.
 * Always returns a URL — falls back to the category's neutral photo, then to a global fallback.
 */
export function resolveStockImage(text: string, categoryHint?: ItemCategory): string {
  const category = categoryHint ?? inferCategory(text);
  const colour = extractColour(text);
  const bucket = CATALOG[category];
  const photoId = (colour && bucket[colour]) ?? bucket.neutral;
  return photoId ? pexelsImage(photoId) : GLOBAL_FALLBACK;
}
