import { Sparkles } from "lucide-react";

const dominantColours = [
  { name: "Navy", colour: "#1E3A5F", percentage: 18 },
  { name: "White", colour: "#F2F1EC", percentage: 16 },
  { name: "Grey", colour: "#9A9A96", percentage: 14 },
  { name: "Black", colour: "#2C2C2A", percentage: 13 },
  { name: "Denim", colour: "#55779E", percentage: 12 },
  { name: "Sage", colour: "#849B8A", percentage: 10 },
  { name: "Burgundy", colour: "#7B2D3E", percentage: 9 },
  { name: "Camel", colour: "#B88A5A", percentage: 8 },
];

const recommendations = [
  {
    title: "Colours that suit you",
    description:
      "These cool, grounded shades naturally complement your wardrobe and create easy combinations.",
    borderColour: "#0F7B6F",
    colours: [
      { name: "Navy", value: "#1E3A5F" },
      { name: "Sapphire", value: "#1E56A0" },
      { name: "Slate", value: "#667788" },
      { name: "Cool white", value: "#F2F1EC" },
      { name: "Emerald", value: "#0F7B6F" },
    ],
  },
  {
    title: "Colours to explore",
    description:
      "Introduce these considered accents to add range while staying close to your natural palette.",
    borderColour: "#14B8A6",
    colours: [
      { name: "Plum", value: "#69445F" },
      { name: "Dusty rose", value: "#B77B89" },
      { name: "Icy blue", value: "#A9C9DB" },
      { name: "Pine", value: "#315C52" },
      { name: "Aubergine", value: "#4E3047" },
    ],
  },
  {
    title: "Colours to use sparingly",
    description:
      "These strong warm tones can overpower your palette, so use them as small, intentional details.",
    borderColour: "#C4314B",
    colours: [
      { name: "Mustard", value: "#C89B35" },
      { name: "Orange", value: "#D66A32" },
      { name: "Warm beige", value: "#C9AE87" },
      { name: "Tomato", value: "#C94C3B" },
      { name: "Neon yellow", value: "#D7DA43" },
    ],
  },
];

export default function ColourProfilePage() {
  return (
    <div className="mx-auto max-w-[1200px]">
      <header className="mb-8">
        <h1 className="font-serif text-[36px] italic leading-none text-obsidian">
          Your colour profile
        </h1>
        <p className="mt-2.5 text-[13px] font-light text-stone">
          Based on your wardrobe and style preferences
        </p>
      </header>

      <section
        aria-labelledby="colour-personality-heading"
        className="grid gap-8 rounded-2xl border-[0.5px] border-parchment bg-white p-6 md:grid-cols-[220px_1fr] md:items-center lg:gap-12"
      >
        <div className="flex min-h-[210px] items-center justify-center">
          <div
            className="relative h-[190px] w-[210px]"
            role="img"
            aria-label="Overlapping cool blue, warm amber, and neutral grey colour circles"
          >
            <div
              aria-hidden="true"
              className="absolute left-3 top-4 h-[116px] w-[116px] rounded-full opacity-80 mix-blend-multiply shadow-[inset_0_0_0_1px_rgba(255,255,255,0.35)]"
              style={{ backgroundColor: "#4D78AB" }}
            />
            <div
              aria-hidden="true"
              className="absolute right-3 top-4 h-[116px] w-[116px] rounded-full opacity-75 mix-blend-multiply shadow-[inset_0_0_0_1px_rgba(255,255,255,0.35)]"
              style={{ backgroundColor: "#D69A70" }}
            />
            <div
              aria-hidden="true"
              className="absolute bottom-1 left-1/2 h-[116px] w-[116px] -translate-x-1/2 rounded-full opacity-80 mix-blend-multiply shadow-[inset_0_0_0_1px_rgba(255,255,255,0.35)]"
              style={{ backgroundColor: "#B9BAB7" }}
            />
            <div
              aria-hidden="true"
              className="absolute left-1/2 top-[82px] h-8 w-8 -translate-x-1/2 rounded-full border-4 border-white/80 bg-obsidian/80 shadow-sm"
            />
          </div>
        </div>

        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">
            Your colour personality
          </p>
          <h2
            id="colour-personality-heading"
            className="mt-2 font-serif text-[28px] italic leading-tight text-obsidian"
          >
            Cool and Neutral
          </h2>
          <p className="mt-3 max-w-[680px] text-[13px] font-light leading-[1.7] text-stone">
            Your wardrobe is predominantly cool-toned with strong neutral
            foundations. You gravitate toward blues, whites, and greys with
            occasional accent colours.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-full bg-sapphire-light px-3 py-1.5 text-[11px] font-medium text-sapphire">
              Cool tones 60%
            </span>
            <span className="rounded-full bg-[#F0EFEB] px-3 py-1.5 text-[11px] font-medium text-[#666560]">
              Neutral 30%
            </span>
            <span className="rounded-full bg-[#FFF3DF] px-3 py-1.5 text-[11px] font-medium text-[#A56820]">
              Warm 10%
            </span>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="dominant-colours-heading"
        className="mt-5 rounded-2xl border-[0.5px] border-parchment bg-white p-6"
      >
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">
              Your colour palette
            </p>
            <h2
              id="dominant-colours-heading"
              className="mt-2 font-serif text-[22px] italic text-obsidian"
            >
              Your dominant colours
            </h2>
          </div>
          <p className="text-[11px] font-light text-stone">
            Share of wardrobe items
          </p>
        </div>

        <div className="mt-7 grid grid-cols-4 gap-x-4 gap-y-7 sm:grid-cols-8">
          {dominantColours.map((colour) => (
            <div key={colour.name} className="flex flex-col items-center text-center">
              <div
                className="h-10 w-10 rounded-full border-[0.5px] border-parchment shadow-[0_3px_10px_rgba(13,13,11,0.08)]"
                style={{ backgroundColor: colour.colour }}
                role="img"
                aria-label={`${colour.name}, ${colour.percentage}% of wardrobe`}
              />
              <p className="mt-2 text-[11px] font-medium text-obsidian">
                {colour.percentage}%
              </p>
              <p className="mt-0.5 text-[10px] font-light text-stone">
                {colour.name}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="recommendations-heading" className="mt-8">
        <div className="mb-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone">
            Colour recommendations
          </p>
          <h2
            id="recommendations-heading"
            className="mt-2 font-serif text-[22px] italic text-obsidian"
          >
            Make your palette work harder
          </h2>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {recommendations.map((recommendation) => (
            <article
              key={recommendation.title}
              className="rounded-r-2xl border-y-[0.5px] border-r-[0.5px] border-parchment bg-white p-6"
              style={{ borderLeft: `3px solid ${recommendation.borderColour}` }}
            >
              <h3 className="font-serif text-[18px] italic text-obsidian">
                {recommendation.title}
              </h3>
              <p className="mt-2 min-h-[62px] text-[12px] font-light leading-[1.65] text-stone">
                {recommendation.description}
              </p>

              <div className="mt-5 flex flex-wrap gap-3.5">
                {recommendation.colours.map((colour) => (
                  <div key={colour.name} className="group relative">
                    <div
                      className="h-9 w-9 rounded-full border-[0.5px] border-parchment shadow-sm transition-transform group-hover:scale-110"
                      style={{ backgroundColor: colour.value }}
                      role="img"
                      aria-label={colour.name}
                    />
                    <span className="pointer-events-none absolute left-1/2 top-11 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-obsidian px-2 py-1 text-[9px] text-ivory shadow-lg group-hover:block">
                      {colour.name}
                    </span>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="stylist-insight-heading"
        className="mt-5 rounded-2xl border-[0.5px] border-sapphire/10 bg-sapphire-light p-6 sm:p-7"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/80">
            <Sparkles className="h-5 w-5 text-sapphire" aria-hidden="true" />
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-sapphire">
              Stylist insight
            </p>
            <h2
              id="stylist-insight-heading"
              className="mt-2 max-w-[760px] font-serif text-[18px] italic leading-snug text-obsidian"
            >
              Adding one warm accent colour would significantly expand your outfit
              combinations
            </h2>
            <p className="mt-2 max-w-[820px] text-[13px] font-light leading-[1.7] text-stone">
              Try a muted terracotta scarf, belt, or lightweight layer. A small warm
              detail will complement your cool neutrals without competing with the
              colours you already wear most.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

// Sprint check: sprint-9 item 12
