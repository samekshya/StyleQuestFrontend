"use client";

import React, { useState, useEffect } from "react";
import {
  Cloud,
  CloudRain,
  Sun,
  Thermometer,
  Sparkles,
  Check,
  ShoppingBag,
  type LucideIcon,
} from "lucide-react";
import { Dropdown } from "@/components/ui/Dropdown";
import api from "@/lib/api";
import toast from "react-hot-toast";
import type { Outfit, Weather } from "@/types";

const weatherIcons: Record<string, { icon: LucideIcon; color: string }> = {
  sunny: { icon: Sun, color: "#C9A86C" },
  cloudy: { icon: Cloud, color: "#888780" },
  rainy: { icon: CloudRain, color: "#1E56A0" },
  cold: { icon: Thermometer, color: "#1E56A0" },
  hot: { icon: Sun, color: "#C4314B" },
};

const occasions = [
  "Casual",
  "Work",
  "College",
  "Date night",
  "Gym",
  "Formal",
].map((o) => ({ value: o.toLowerCase().replace(" ", "-"), label: o }));

const border = "0.5px solid #E5E3DC";

export default function PlanTomorrowPage() {
  const [occasion, setOccasion] = useState("");
  const [suggestion, setSuggestion] = useState<Outfit | null>(null);
  const [loading, setLoading] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [weather, setWeather] = useState<Weather | null>(null);

  useEffect(() => {
    api
      .get<{ success: boolean; weather: Weather }>("/planning/weather")
      .then((r) => setWeather(r.data.weather))
      .catch(() => setWeather(null));
  }, []);

  const occasionLabel =
    occasions.find((o) => o.value === occasion)?.label || occasion;

  const getSuggestion = async () => {
    if (!occasion) {
      toast.error("Select an occasion first");
      return;
    }
    setLoading(true);
    setAccepted(false);
    try {
      const r = await api.post<{ success: boolean; outfit: Outfit }>(
        "/outfits/generate",
        { occasion }
      );
      setSuggestion(r.data.outfit);
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async () => {
    if (!suggestion) return;
    try {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      await api.post("/planning", {
        outfitId: suggestion.id,
        occasion,
        date: tomorrow.toISOString(),
      });
      setAccepted(true);
      toast.success("Outfit planned for tomorrow");
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="max-w-[560px] mx-auto">
      <div className="mb-8">
        <h1 className="font-serif italic text-[36px] text-obsidian leading-none mb-2.5">
          Plan tomorrow
        </h1>
        <p className="text-[13px] font-sans font-light text-stone">
          Let AI curate tomorrow&apos;s outfit based on your occasion and the
          weather.
        </p>
      </div>

      <div
        className="bg-white rounded-xl px-6 py-5 mb-5 flex items-center justify-between"
        style={{ border }}
      >
        <div className="flex items-center gap-4">
          {(() => {
            const entry =
              weatherIcons[weather?.condition?.toLowerCase() || ""] ||
              weatherIcons.cloudy;
            const Icon = entry.icon;
            return (
              <Icon
                className="h-6 w-6"
                strokeWidth={1.5}
                style={{ color: entry.color }}
              />
            );
          })()}
          <div>
            <p className="text-[11px] font-sans font-normal text-stone tracking-[0.08em]">
              Tomorrow&apos;s weather
            </p>
            <p className="font-serif italic text-[20px] text-obsidian">
              {weather ? `${Math.round(weather.temperature)} degrees` : "..."}
            </p>
            {weather && (
              <p className="text-[11px] font-sans font-light text-stone mt-0.5">
                Humidity {weather.humidity}% · Wind {weather.windSpeed} km/h
              </p>
            )}
          </div>
        </div>
        <p className="text-[13px] font-sans font-light text-stone capitalize">
          {weather?.condition || "Loading forecast"}
        </p>
      </div>

      <div className="bg-white rounded-xl p-6 mb-5" style={{ border }}>
        <p className="text-[11px] font-sans font-normal text-stone tracking-[0.08em] mb-2">
          What is the occasion?
        </p>
        <Dropdown
          icon={<ShoppingBag />}
          options={occasions}
          value={occasion}
          onChange={setOccasion}
          placeholder="Select an occasion"
        />
        <button
          onClick={getSuggestion}
          disabled={loading || !occasion}
          className="w-full h-12 mt-4 bg-obsidian text-ivory text-[13px] font-sans font-medium tracking-[0.02em] rounded-lg hover:bg-obsidian/90 transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
        >
          {loading ? (
            <svg
              className="animate-spin h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Get AI suggestion
            </>
          )}
        </button>
      </div>

      {suggestion && (
        <div
          className="bg-sapphire-light rounded-xl p-6 mb-5"
          style={{ borderLeft: "3px solid #1E56A0" }}
        >
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-3.5 w-3.5 text-sapphire" />
            <span className="text-[11px] font-sans font-medium text-sapphire tracking-[0.04em]">
              AI suggests
            </span>
          </div>
          <h3 className="font-serif italic text-[20px] text-obsidian leading-tight mb-2">
            {suggestion.name}
          </h3>
          <p className="text-[13px] font-sans font-light text-stone leading-relaxed mb-1">
            {suggestion.notes ||
              "This look balances comfort and style for the expected weather, aligned with your aesthetic profile."}
          </p>
          <p className="text-[12px] font-sans font-light text-sapphire mb-5">
            {suggestion.confidence}% match for {occasionLabel.toLowerCase()}
          </p>

          {!accepted ? (
            <div className="flex gap-3">
              <button
                onClick={handleAccept}
                className="flex-1 h-12 bg-teal text-white text-[13px] font-sans font-medium tracking-[0.02em] rounded-lg hover:bg-teal/90 transition-colors flex items-center justify-center gap-2"
              >
                <Check className="h-4 w-4" />
                Accept
              </button>
              <button
                onClick={getSuggestion}
                className="h-12 px-5 bg-white rounded-lg text-[13px] font-sans font-medium tracking-[0.02em] text-obsidian hover:bg-parchment/40 transition-colors"
                style={{ border }}
              >
                Change
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-teal">
              <Check className="h-4 w-4" />
              <span className="text-[13px] font-sans font-medium">
                Planned for tomorrow
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
