import {
  ExternalLink,
  Sparkles,
} from "lucide-react";
import { resolveStockImage, type ItemCategory } from "@/lib/stockImageMatch";

const CATEGORY_HINTS: Record<string, ItemCategory> = {
  Top: "top",
  Bottom: "bottom",
  Shoes: "shoes",
  Outerwear: "outerwear",
  Accessory: "accessory",
};

const recommendations = [
  {
    name: "White formal shirt",
    category: "Top",
    outfitsUnlocked: 8,
    explanation:
      "You have 3 formal trousers but no formal tops. A white shirt would pair with all of them.",
  },
  {
    name: "Black leather belt",
    category: "Accessory",
    outfitsUnlocked: 6,
    explanation:
      "A belt would complete your formal and smart casual looks that currently feel unfinished.",
  },
  {
    name: "Ankle boots",
    category: "Shoes",
    outfitsUnlocked: 5,
    explanation:
      "Your shoe collection lacks a versatile ankle boot that works for both casual and office occasions.",
  },
  {
    name: "Grey cardigan",
    category: "Outerwear",
    outfitsUnlocked: 4,
    explanation:
      "A neutral cardigan would add layering options to 4 existing outfit combinations.",
  },
  {
    name: "Navy chinos",
    category: "Bottom",
    outfitsUnlocked: 4,
    explanation:
      "Navy chinos would bridge your casual and smart casual wardrobe sections.",
  },
  {
    name: "White sneakers",
    category: "Shoes",
    outfitsUnlocked: 3,
    explanation:
      "Clean white sneakers are missing from your casual outfit combinations.",
  },
].map((item) => ({
  ...item,
  // Demo-only placeholder (not a real Cloudinary upload): these are hypothetical items the
  // user doesn't own yet, so there's no WardrobeItem to source a photo from.
  imageUrl: resolveStockImage(item.name, CATEGORY_HINTS[item.category]),
}));

const budgetOptions = [
  {
    label: "Budget-friendly",
    value: "$80-120 total",
    valueClass: "text-stone",
  },
  {
    label: "Mid-range",
    value: "$150-250 total",
    valueClass: "text-sapphire",
  },
  {
    label: "Premium",
    value: "$300+ total",
    valueClass: "text-obsidian",
  },
];

export default function ShoppingAssistantPage() {
  return (
    <div className="mx-auto max-w-[1160px]">
      <header className="mb-8">
        <h1 className="font-serif text-[36px] italic leading-none text-obsidian">
          Shopping assistant
        </h1>
        <p className="mt-2.5 text-[13px] font-light text-stone">
          Smart recommendations based on your wardrobe gaps
        </p>
      </header>

      <section
        aria-label="AI shopping insight"
        className="flex items-center gap-3 rounded-xl bg-sapphire px-5 py-4 text-white"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
        </span>
        <p className="text-[12px] font-light leading-relaxed sm:text-[13px]">
          AI identified 6 items that would significantly expand your outfit
          combinations
        </p>
      </section>

      <section aria-labelledby="shopping-priorities-heading" className="mt-9">
        <div>
          <h2
            id="shopping-priorities-heading"
            className="font-serif text-[24px] italic text-obsidian"
          >
            Shopping priorities
          </h2>
          <p className="mt-1.5 text-[12px] font-light text-stone">
            Items ranked by how many new outfits they would unlock
          </p>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          {recommendations.map((item, index) => {
            const shoppingUrl = `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(
              item.name,
            )}`;

            return (
              <article
                key={item.name}
                className="rounded-xl border-[0.5px] border-parchment bg-white p-6 transition-shadow hover:shadow-[0_14px_36px_rgba(13,13,11,0.06)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-ruby-light px-3 py-1.5 text-[11px] font-medium text-ruby">
                    #{index + 1} Priority
                  </span>
                  <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-stone">
                    {item.category}
                  </span>
                </div>

                <div className="mt-5 h-40 overflow-hidden rounded-xl bg-ivory">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="mt-5">
                  <h3 className="font-serif text-[18px] italic text-obsidian">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-[12px] font-light text-stone">
                    {item.category}
                  </p>
                </div>

                <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-sapphire-light px-3 py-1.5">
                  <Sparkles
                    className="h-3.5 w-3.5 text-sapphire"
                    aria-hidden="true"
                  />
                  <span className="text-[11px] font-medium text-sapphire">
                    Would unlock {item.outfitsUnlocked} new outfits
                  </span>
                </div>

                <div className="mt-5">
                  <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-obsidian">
                    Why you need this
                  </p>
                  <p className="mt-2 min-h-[40px] text-[12px] font-light leading-[1.65] text-stone">
                    {item.explanation}
                  </p>
                </div>

                <div className="mt-5 border-t border-parchment pt-4">
                  <a
                    href={shoppingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-md text-[12px] font-medium text-emerald transition-colors hover:text-emerald-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald/30 focus-visible:ring-offset-2"
                    aria-label={`View items similar to ${item.name} in a new tab`}
                  >
                    View similar items
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section
        aria-labelledby="estimated-budget-heading"
        className="mt-8 rounded-2xl border-[0.5px] border-parchment bg-white p-6 sm:p-7"
      >
        <h2
          id="estimated-budget-heading"
          className="font-serif text-[22px] italic text-obsidian"
        >
          Estimated budget
        </h2>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {budgetOptions.map((option, index) => (
            <div
              key={option.label}
              className={`rounded-xl bg-ivory px-5 py-4 ${
                index > 0 ? "sm:border-l sm:border-parchment" : ""
              }`}
            >
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-stone">
                {option.label}
              </p>
              <p
                className={`mt-2 font-serif text-[18px] italic ${option.valueClass}`}
              >
                {option.value}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-5 text-[11px] font-light italic leading-relaxed text-stone">
          These estimates are approximate. StyleQuest does not sell products or
          receive commissions.
        </p>
      </section>
    </div>
  );
}
