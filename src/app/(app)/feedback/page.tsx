"use client";

import React, { useState } from "react";
import {
  Upload,
  ArrowRight,
  Shirt,
  Angry,
  Frown,
  Meh,
  Smile,
  Laugh,
} from "lucide-react";
import { cn } from "@/lib/utils";
import api from "@/lib/api";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

const ratings = [
  { value: 1, icon: Angry, label: "Terrible" },
  { value: 2, icon: Frown, label: "Bad" },
  { value: 3, icon: Meh, label: "Okay" },
  { value: 4, icon: Smile, label: "Good" },
  { value: 5, icon: Laugh, label: "Amazing" },
];

const workTags = [
  "Colour palette",
  "Fit and silhouette",
  "Comfort",
  "Occasion suitability",
  "Overall look",
  "Fabric quality",
  "Layering",
  "Accessories",
];

const border = "0.5px solid #E5E3DC";

export default function FeedbackPage() {
  const router = useRouter();
  const [rating, setRating] = useState<number | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const toggleTag = (tag: string) =>
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );

  const handleSubmit = async () => {
    if (!rating) {
      toast.error("Please select a rating");
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/feedback", { rating, tags: selectedTags });
      toast.success("Thank you for your feedback");
      router.push("/dashboard");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="font-serif italic text-[36px] text-obsidian leading-none mb-2.5">
          Today&apos;s feedback
        </h1>
        <p className="text-[13px] font-sans font-light text-stone">
          How did today&apos;s outfit make you feel?
        </p>
      </div>

      <div className="bg-white rounded-xl p-6 mb-5" style={{ border }}>
        <div className="flex items-center gap-4">
          <div
            className="w-14 h-14 bg-ivory rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ border }}
          >
            <Shirt className="h-6 w-6 text-stone" strokeWidth={1.5} />
          </div>
          <div>
            <h3 className="font-serif italic text-[18px] text-obsidian">
              Today&apos;s outfit
            </h3>
            <p className="text-[12px] font-sans font-light text-stone mt-0.5">
              Casual Monday look
            </p>
          </div>
          <ArrowRight className="h-4 w-4 text-stone ml-auto" />
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 mb-5" style={{ border }}>
        <p className="text-[11px] font-sans font-normal text-stone tracking-[0.08em] mb-5">
          How did it feel?
        </p>
        <div className="flex gap-3">
          {ratings.map(({ value, icon: Icon, label }) => {
            const selected = rating === value;
            return (
              <button
                key={value}
                onClick={() => setRating(value)}
                className="flex-1 flex flex-col items-center gap-2 py-4 rounded-xl bg-white transition-all"
                style={{
                  border,
                  borderLeft: selected
                    ? "3px solid #0F7B6F"
                    : "3px solid #E5E3DC",
                }}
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
                    "text-[11px] font-sans",
                    selected
                      ? "text-emerald font-medium"
                      : "text-stone font-light"
                  )}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 mb-5" style={{ border }}>
        <p className="text-[11px] font-sans font-normal text-stone tracking-[0.08em] mb-4">
          What worked well?
        </p>
        <div className="flex flex-wrap gap-2">
          {workTags.map((tag) => (
            <button
              key={tag}
              onClick={() => toggleTag(tag)}
              className={cn(
                "px-3 py-1.5 rounded text-[11px] font-sans transition-all",
                selectedTags.includes(tag)
                  ? "bg-emerald-light text-emerald font-normal"
                  : "bg-ivory text-stone font-light hover:bg-parchment/50"
              )}
              style={{
                border: selectedTags.includes(tag)
                  ? "1px solid #0F7B6F"
                  : border,
              }}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 mb-6" style={{ border }}>
        <p className="text-[11px] font-sans font-normal text-stone tracking-[0.08em] mb-4">
          Share a photo of the look (optional)
        </p>
        <div
          className="h-[120px] rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-parchment/20 transition-colors"
          style={{ border: "1.5px dashed #E5E3DC" }}
        >
          <Upload className="h-6 w-6 text-stone mb-2" strokeWidth={1.5} />
          <p className="text-[12px] font-sans font-light text-stone">
            Upload a photo
          </p>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => router.push("/dashboard")}
          className="flex-1 h-12 bg-white rounded-lg text-[13px] font-sans font-medium tracking-[0.02em] text-obsidian hover:bg-parchment/40 transition-colors"
          style={{ border }}
        >
          Skip
        </button>
        <button
          onClick={handleSubmit}
          disabled={submitting || !rating}
          className="flex-1 h-12 bg-obsidian text-ivory text-[13px] font-sans font-medium tracking-[0.02em] rounded-lg hover:bg-obsidian/90 transition-colors disabled:opacity-40"
        >
          {submitting ? "Submitting" : "Submit feedback"}
        </button>
      </div>
    </div>
  );
}
