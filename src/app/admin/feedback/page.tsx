"use client";

import React, { useEffect, useState } from "react";
import { Star, ChevronDown, ChevronUp } from "lucide-react";
import api from "@/lib/api";
import toast from "react-hot-toast";
import type { Feedback } from "@/types";

const border = "0.5px solid #E5E3DC";

export default function AdminFeedbackPage() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<number | "all">("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<Feedback[]>("/admin/feedback")
      .then((r) => setFeedbacks(r.data))
      .catch(() => toast.error("Could not load feedback"))
      .finally(() => setLoading(false));
  }, []);

  const avgRating =
    feedbacks.length > 0
      ? (feedbacks.reduce((a, b) => a + b.rating, 0) / feedbacks.length).toFixed(1)
      : "N/A";

  const filtered =
    filter === "all" ? feedbacks : feedbacks.filter((f) => f.rating === filter);

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif italic text-[36px] text-obsidian leading-none mb-1">Feedback</h1>
        <p className="text-[13px] font-sans font-light text-stone">
          {feedbacks.length} responses, avg {avgRating} / 5
        </p>
      </div>

      <div className="flex items-center gap-3 mb-6">
        {(["all", 5, 4, 3, 2, 1] as const).map((r) => (
          <button
            key={r}
            onClick={() => setFilter(r)}
            className={`h-9 px-4 rounded-lg text-[12px] font-sans transition-all ${
              filter === r
                ? "bg-obsidian text-ivory"
                : "bg-white text-stone hover:bg-parchment/30"
            }`}
            style={{ border: filter === r ? "1px solid #0D0D0B" : border }}
          >
            {r === "all" ? "All ratings" : `${r} star`}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-16 bg-parchment/40 rounded-xl animate-pulse" />
            ))
          : filtered.map((fb) => (
              <div key={fb.id} className="bg-white rounded-xl overflow-hidden" style={{ border }}>
                <button
                  className="w-full text-left px-5 py-4 flex items-center gap-4"
                  onClick={() => setExpandedId(expandedId === fb.id ? null : fb.id)}
                >
                  <span className="w-9 h-9 rounded-full bg-ivory flex items-center justify-center flex-shrink-0 font-serif italic text-[16px] text-obsidian" style={{ border }}>
                    {fb.rating}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < fb.rating ? "text-emerald fill-emerald" : "text-parchment"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-[12px] font-sans font-light text-stone mt-0.5 truncate">
                      {fb.comment || "No comment provided."}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-[11px] font-sans text-stone">
                      {new Date(fb.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  {expandedId === fb.id ? (
                    <ChevronUp className="h-4 w-4 text-stone flex-shrink-0" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-stone flex-shrink-0" />
                  )}
                </button>

                {expandedId === fb.id && (
                  <div className="px-5 pb-4" style={{ borderTop: border }}>
                    <p className="text-[13px] font-sans font-light text-obsidian leading-relaxed pt-4">
                      {fb.comment || "No comment provided."}
                    </p>
                    {fb.tags && fb.tags.length > 0 && (
                      <div className="flex gap-2 flex-wrap mt-3">
                        {fb.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[10px] font-sans font-medium text-stone px-2 py-0.5 rounded-full bg-parchment"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
      </div>

      {!loading && filtered.length === 0 && (
        <div className="py-16 text-center">
          <p className="text-[13px] font-sans font-light text-stone">No feedback at this rating.</p>
        </div>
      )}
    </div>
  );
}
