"use client";

import { FormEvent, useState } from "react";
import {
  Calendar,
  CalendarDays,
  Check,
  Cloud,
  Sparkles,
  Tag,
} from "lucide-react";
import { resolveStockImage } from "@/lib/stockImageMatch";

type EventStatus = "upcoming" | "past";

type StyleEvent = {
  id: string;
  name: string;
  date: string;
  occasion: string;
  impression?: string;
  status: EventStatus;
};

type OutfitSuggestion = {
  id: string;
  name: string;
  tags: string[];
  description: string;
  imageUrl: string;
};

const occasionOptions = [
  "Casual",
  "Business casual",
  "Smart casual",
  "Formal",
  "Black tie",
  "Gym",
  "Date night",
  "Party",
];

const initialEvents: StyleEvent[] = [
  {
    id: "presentation-day",
    name: "Presentation day",
    date: "2026-08-05",
    occasion: "Business casual",
    impression: "Confident and professional",
    status: "upcoming",
  },
  {
    id: "dinner-at-leela",
    name: "Dinner at Leela",
    date: "2026-08-14",
    occasion: "Date night",
    impression: "Polished and relaxed",
    status: "upcoming",
  },
  {
    id: "graduation-dinner",
    name: "Graduation dinner",
    date: "2026-06-20",
    occasion: "Formal",
    impression: "Elegant and memorable",
    status: "past",
  },
];

const outfitSuggestionBases: Omit<OutfitSuggestion, "imageUrl">[] = [
  {
    id: "refined-layers",
    name: "Refined layers",
    tags: ["Navy overshirt", "Ivory knit", "Tailored trousers"],
    description:
      "Balanced proportions and a grounded neutral palette create a polished look without feeling overdressed.",
  },
  {
    id: "quiet-confidence",
    name: "Quiet confidence",
    tags: ["White shirt", "Navy chinos", "Leather loafers"],
    description:
      "A crisp foundation and structured separates communicate confidence while remaining comfortable.",
  },
  {
    id: "modern-classic",
    name: "Modern classic",
    tags: ["Grey cardigan", "Black trousers", "Minimal trainers"],
    description:
      "Soft layering adds depth while the clean footwear keeps the outfit current and versatile.",
  },
];

const outfitSuggestions: OutfitSuggestion[] = outfitSuggestionBases.map((outfit) => ({
  ...outfit,
  // Demo-only placeholder: these are hypothetical AI-suggested combinations, not a real
  // saved Outfit, so there's no photo to source. Uses the first tag as the hero garment.
  imageUrl: resolveStockImage(outfit.tags[0]),
}));

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));

const escapeCalendarText = (value: string) =>
  value
    .replace(/\\/g, "\\\\")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;")
    .replace(/\n/g, "\\n");

export default function CalendarEventsPage() {
  const [events, setEvents] = useState<StyleEvent[]>(initialEvents);
  const [selectedEvent, setSelectedEvent] = useState<StyleEvent | null>(
    initialEvents[0],
  );
  const [selectedOutfit, setSelectedOutfit] = useState<OutfitSuggestion>(
    outfitSuggestions[0],
  );
  const [eventName, setEventName] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [occasion, setOccasion] = useState(occasionOptions[0]);
  const [impression, setImpression] = useState("");

  const handleAddEvent = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const newEvent: StyleEvent = {
      id: `${Date.now()}-${eventName.toLowerCase().replace(/\s+/g, "-")}`,
      name: eventName.trim(),
      date: eventDate,
      occasion,
      impression: impression.trim() || undefined,
      status: "upcoming",
    };

    setEvents((current) => [newEvent, ...current]);
    setSelectedEvent(newEvent);
    setSelectedOutfit(outfitSuggestions[0]);
    setEventName("");
    setEventDate("");
    setOccasion(occasionOptions[0]);
    setImpression("");
  };

  const handleSelectEvent = (styleEvent: StyleEvent) => {
    setSelectedEvent(styleEvent);
    setSelectedOutfit(outfitSuggestions[0]);
  };

  const handleAddToCalendar = () => {
    if (!selectedEvent) return;

    const startDate = selectedEvent.date.replace(/-/g, "");
    const nextDate = new Date(`${selectedEvent.date}T00:00:00Z`);
    nextDate.setUTCDate(nextDate.getUTCDate() + 1);
    const endDate = nextDate.toISOString().slice(0, 10).replace(/-/g, "");
    const description = `${selectedEvent.occasion} outfit: ${selectedOutfit.name}`;
    const calendarContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//StyleQuest//Calendar and Events//EN",
      "BEGIN:VEVENT",
      `UID:${selectedEvent.id}@stylequest`,
      `DTSTART;VALUE=DATE:${startDate}`,
      `DTEND;VALUE=DATE:${endDate}`,
      `SUMMARY:${escapeCalendarText(selectedEvent.name)}`,
      `DESCRIPTION:${escapeCalendarText(description)}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([calendarContent], {
      type: "text/calendar;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${selectedEvent.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")}.ics`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-[1240px]">
      <header className="mb-8">
        <h1 className="font-serif text-[36px] italic leading-none text-obsidian">
          Calendar and events
        </h1>
        <p className="mt-2.5 text-[13px] font-light text-stone">
          Plan your outfits for upcoming occasions
        </p>
      </header>

      <div className="grid items-start gap-7 lg:grid-cols-[360px_minmax(0,1fr)]">
        <aside>
          <section
            aria-labelledby="add-event-heading"
            className="rounded-2xl border-[0.5px] border-parchment bg-white p-6"
          >
            <h2
              id="add-event-heading"
              className="font-serif text-[20px] italic text-obsidian"
            >
              Add new event
            </h2>

            <form className="mt-5 space-y-4" onSubmit={handleAddEvent}>
              <label className="block">
                <span className="mb-2 block text-[11px] font-medium uppercase tracking-[0.08em] text-stone">
                  Event name
                </span>
                <span className="relative block">
                  <CalendarDays
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={eventName}
                    onChange={(event) => setEventName(event.target.value)}
                    placeholder="Team presentation"
                    required
                    className="h-12 w-full rounded-lg border-[0.5px] border-parchment bg-white pl-10 pr-3.5 text-[13px] font-light text-obsidian placeholder:text-stone/50 focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/10"
                  />
                </span>
              </label>

              <label className="block">
                <span className="mb-2 block text-[11px] font-medium uppercase tracking-[0.08em] text-stone">
                  Date
                </span>
                <span className="relative block">
                  <Calendar
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone"
                    aria-hidden="true"
                  />
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(event) => setEventDate(event.target.value)}
                    required
                    className="h-12 w-full rounded-lg border-[0.5px] border-parchment bg-white pl-10 pr-3.5 text-[13px] font-light text-obsidian focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/10"
                  />
                </span>
              </label>

              <label className="block">
                <span className="mb-2 block text-[11px] font-medium uppercase tracking-[0.08em] text-stone">
                  Occasion or dress code
                </span>
                <span className="relative block">
                  <Tag
                    className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-stone"
                    aria-hidden="true"
                  />
                  <select
                    value={occasion}
                    onChange={(event) => setOccasion(event.target.value)}
                    className="h-12 w-full appearance-none rounded-lg border-[0.5px] border-parchment bg-white pl-10 pr-3.5 text-[13px] font-light text-obsidian focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/10"
                  >
                    {occasionOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </span>
              </label>

              <label className="block">
                <span className="mb-2 block text-[11px] font-medium uppercase tracking-[0.08em] text-stone">
                  Desired impression
                </span>
                <span className="relative block">
                  <Sparkles
                    className="pointer-events-none absolute left-3.5 top-4 h-4 w-4 text-stone"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={impression}
                    onChange={(event) => setImpression(event.target.value)}
                    placeholder="Confident, professional, relaxed..."
                    className="h-12 w-full rounded-lg border-[0.5px] border-parchment bg-white pl-10 pr-3.5 text-[13px] font-light text-obsidian placeholder:text-stone/50 focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/10"
                  />
                </span>
              </label>

              <button
                type="submit"
                className="flex h-12 w-full items-center justify-center rounded-lg bg-obsidian px-5 text-[13px] font-medium text-ivory transition-colors hover:bg-emerald focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald/30 focus-visible:ring-offset-2"
              >
                Get outfit suggestions
              </button>
            </form>
          </section>

          <section aria-labelledby="upcoming-events-heading" className="mt-7">
            <h2
              id="upcoming-events-heading"
              className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone"
            >
              Upcoming events
            </h2>

            <div className="mt-3 space-y-3">
              {events.map((styleEvent) => {
                const isSelected = selectedEvent?.id === styleEvent.id;

                return (
                  <article
                    key={styleEvent.id}
                    className={`rounded-lg border-[0.5px] bg-white p-4 transition-colors ${
                      isSelected
                        ? "border-emerald/40 ring-2 ring-emerald/5"
                        : "border-parchment"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          styleEvent.status === "upcoming"
                            ? "bg-emerald"
                            : "bg-stone"
                        }`}
                        aria-label={
                          styleEvent.status === "upcoming"
                            ? "Upcoming event"
                            : "Past event"
                        }
                      />
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-serif text-[15px] italic text-obsidian">
                          {styleEvent.name}
                        </h3>
                        <p className="mt-1 text-[11px] font-light text-stone">
                          {formatDate(styleEvent.date)}
                        </p>
                        <span className="mt-2 inline-flex rounded-full bg-ivory px-2.5 py-1 text-[9px] font-medium text-stone">
                          {styleEvent.occasion}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSelectEvent(styleEvent)}
                        className="shrink-0 text-[11px] font-medium text-emerald transition-colors hover:text-emerald-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald/30"
                      >
                        View outfit
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </aside>

        <section aria-live="polite">
          {!selectedEvent ? (
            <div className="flex min-h-[520px] flex-col items-center justify-center rounded-2xl border-[0.5px] border-parchment bg-white px-6 text-center">
              <Calendar
                className="h-12 w-12 text-stone"
                strokeWidth={1}
                aria-hidden="true"
              />
              <h2 className="mt-5 font-serif text-[22px] italic text-stone">
                Select an event
              </h2>
              <p className="mt-2 max-w-[420px] text-[13px] font-light leading-relaxed text-stone">
                Add an event on the left or select an existing one to see outfit
                suggestions
              </p>
            </div>
          ) : (
            <>
              <section
                aria-labelledby="selected-event-heading"
                className="rounded-2xl border-[0.5px] border-parchment bg-white p-6"
              >
                <h2
                  id="selected-event-heading"
                  className="font-serif text-[26px] italic text-obsidian"
                >
                  {selectedEvent.name}
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-full bg-ivory px-3 py-1.5 text-[10px] font-medium text-stone">
                    {formatDate(selectedEvent.date)}
                  </span>
                  <span className="rounded-full bg-emerald-light px-3 py-1.5 text-[10px] font-medium text-emerald">
                    {selectedEvent.occasion}
                  </span>
                  {selectedEvent.impression && (
                    <span className="rounded-full bg-sapphire-light px-3 py-1.5 text-[10px] font-medium text-sapphire">
                      {selectedEvent.impression}
                    </span>
                  )}
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-parchment pt-4">
                  <Cloud className="h-4 w-4 text-stone" aria-hidden="true" />
                  <p className="text-[12px] font-light text-stone">
                    Weather forecast available 5 days before event
                  </p>
                </div>
              </section>

              <section aria-labelledby="suggested-outfits-heading" className="mt-7">
                <h2
                  id="suggested-outfits-heading"
                  className="font-serif text-[22px] italic text-obsidian"
                >
                  Suggested outfits for this event
                </h2>

                <div className="mt-4 space-y-4">
                  {outfitSuggestions.map((outfit) => {
                    const isSelected = selectedOutfit.id === outfit.id;

                    return (
                      <article
                        key={outfit.id}
                        className={`flex flex-col gap-5 rounded-xl border-[0.5px] bg-white p-4 sm:flex-row sm:items-center ${
                          isSelected
                            ? "border-teal/40 ring-2 ring-teal/5"
                            : "border-parchment"
                        }`}
                      >
                        <div className="h-24 w-full shrink-0 overflow-hidden rounded-lg bg-ivory sm:w-20">
                          <img
                            src={outfit.imageUrl}
                            alt={outfit.name}
                            className="h-full w-full object-cover"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="font-serif text-[18px] italic text-obsidian">
                            {outfit.name}
                          </h3>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {outfit.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full bg-ivory px-2.5 py-1 text-[9px] font-medium text-stone"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                          <p className="mt-3 text-[12px] font-light leading-[1.6] text-stone">
                            <span className="font-medium text-obsidian">
                              Why this works for {selectedEvent.occasion.toLowerCase()}:
                            </span>{" "}
                            {outfit.description}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedOutfit(outfit)}
                          className={`h-9 shrink-0 rounded-lg border px-4 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/30 ${
                            isSelected
                              ? "border-teal bg-teal-light text-teal"
                              : "border-parchment bg-white text-obsidian hover:border-teal hover:text-teal"
                          }`}
                        >
                          {isSelected ? "Selected" : "Select"}
                        </button>
                      </article>
                    );
                  })}
                </div>
              </section>

              <section
                aria-label="Selected outfit confirmation"
                className="mt-5 rounded-xl border border-teal/30 bg-teal-light p-5"
              >
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/70">
                      <Check className="h-4 w-4 text-teal" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-teal">
                        Outfit selected for {selectedEvent.name}
                      </p>
                      <p className="mt-1.5 font-serif text-[18px] italic text-obsidian">
                        {selectedOutfit.name}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddToCalendar}
                    className="flex h-10 shrink-0 items-center justify-center rounded-lg bg-teal px-5 text-[12px] font-medium text-white transition-colors hover:bg-emerald focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/30 focus-visible:ring-offset-2"
                  >
                    Add to calendar
                  </button>
                </div>
              </section>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

// Sprint check: sprint-1 item 11

// Sprint check: sprint-2 item 11

// Sprint check: sprint-3 item 11

// Sprint check: sprint-4 item 11

// Sprint check: sprint-5 item 11

// Sprint check: sprint-6 item 11

// Sprint check: sprint-7 item 11

// Sprint check: sprint-8 item 11

// Sprint check: sprint-9 item 11
