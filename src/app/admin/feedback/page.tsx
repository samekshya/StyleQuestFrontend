"use client";

import React, { useEffect, useState } from "react";
import { Star, ChevronDown, ChevronUp } from "lucide-react";
import api from "@/lib/api";
import type { Feedback } from "@/types";

const border = "0.5px solid #E5E3DC";

// GET /admin/feedback catalogues feedback across every user, so each entry
// carries the submitting user's name/email and the related outfit's name
// (populated, or null if the user/outfit was since deleted).
interface AdminFeedback extends Feedback {
  owner: { id: string; name: string; email: string } | null;
  outfit: { id: string; name: string } | null;
}

export default function AdminFeedbackPage() {
  const [feedbacks, setFeedbacks] = useState<AdminFeedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState<number | "all">("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    // "ignore" guards against this effect firing twice for the same mount
    // (React Strict Mode in dev re-runs effects once), so a stale response
    // from the first run can't overwrite state set by the second, and the
    // error path can't apply twice either.
    let ignore = false;

    const loadFeedback = async () => {
      setLoading(true);
      setError(false);
      try {
        const r = await api.get<{ success: boolean; count: number; feedback: AdminFeedback[] }>(
          "/admin/feedback"
        );
        if (ignore) return;
        setFeedbacks(r.data.feedback ?? []);
      } catch {
        if (ignore) return;
        setError(true);
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    loadFeedback();
    return () => {
      ignore = true;
    };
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

      {error ? (
        <p className="text-[13px] font-sans font-light text-stone text-center py-16">
          Unable to load this data right now
        </p>
      ) : (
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
                    <p className="text-[11px] font-sans font-light text-stone/70 mt-1 truncate">
                      {fb.owner ? `${fb.owner.name} · ${fb.owner.email}` : "Owner deleted"}
                      {fb.outfit ? ` on ${fb.outfit.name}` : ""}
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
      )}

      {!error && !loading && filtered.length === 0 && (
        <div className="py-16 text-center">
          <p className="text-[13px] font-sans font-light text-stone">
            {feedbacks.length === 0 ? "No feedback yet." : "No feedback at this rating."}
          </p>
        </div>
      )}
    </div>
  );
}
