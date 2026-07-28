"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Heart, Sparkles, Shirt, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tag } from "@/components/ui/Tag";
import { ShareOotdButton } from "@/components/features/ShareOotdButton";
import api from "@/lib/api";
import type { Outfit } from "@/types";
import toast from "react-hot-toast";

const border = "0.5px solid #E5E3DC";

export default function OutfitDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [outfit, setOutfit] = useState<Outfit | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFav, setIsFav] = useState(false);
  const [saving, setSaving] = useState(false);
  const [checkedItems, setCheckedItems] = useState<string[]>([]);

  useEffect(() => {
    if (!id) return;
    api
      .get<Outfit>(`/outfits/${id}`)
      .then((r) => {
        setOutfit(r.data);
        setIsFav(r.data.isFavourite);
        setCheckedItems(r.data.items?.map((i) => i.id) || []);
      })
      .catch(() => toast.error("Could not load outfit"))
      .finally(() => setLoading(false));
  }, [id]);

  // PATCH /outfits/:id/favourite toggles, so the local state is only flipped
  // once the backend has accepted the change.
  const handleSave = async () => {
    setSaving(true);
    try {
      await api.patch(`/outfits/${id}/favourite`);
      setIsFav(!isFav);
      toast.success(
        isFav ? "Removed from your collection" : "Outfit saved to your collection"
      );
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  /**
   * Makes sure this outfit is saved before it can be shared. It reuses the same
   * favourite endpoint as the Save button and never creates a second outfit -
   * the id on screen stays the id that gets published.
   */
  const ensureSaved = async () => {
    if (isFav) {
      toast("This outfit is already saved.");
      return;
    }
    await handleSave();
  };

  const toggleItem = (itemId: string) =>
    setCheckedItems((prev) =>
      prev.includes(itemId)
        ? prev.filter((x) => x !== itemId)
        : [...prev, itemId]
    );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-60">
        <div className="w-4 h-4 border-[1.5px] border-sapphire border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!outfit) {
    return (
      <div className="text-center py-20">
        <p className="font-serif italic text-[24px] text-obsidian mb-2">
          Outfit not found
        </p>
        <button
          onClick={() => router.push("/dashboard")}
          className="text-[13px] font-sans text-emerald hover:underline underline-offset-2"
        >
          Return to dashboard
        </button>
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={() => router.push("/dashboard")}
        className="flex items-center gap-2 text-[12px] font-sans text-emerald hover:underline underline-offset-2 mb-8"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to dashboard
      </button>

      {/* Stacks on phones so the detail panel never forces horizontal scroll. */}
      <div className="flex flex-col lg:flex-row gap-8 lg:gap-10 items-start">
        <div className="w-full lg:flex-1 min-w-0">
          <div
            className="h-[400px] bg-ivory rounded-xl flex items-center justify-center mb-4 overflow-hidden"
            style={{ border }}
          >
            {outfit.imageUrl ? (
              <img
                src={outfit.imageUrl}
                alt={outfit.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <Shirt className="h-16 w-16 text-parchment" strokeWidth={1} />
            )}
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-[80px] bg-ivory rounded-lg flex items-center justify-center"
                style={{ border }}
              >
                <Shirt className="h-6 w-6 text-parchment" strokeWidth={1.25} />
              </div>
            ))}
          </div>
        </div>

        <div className="w-full lg:w-[380px] lg:flex-shrink-0 min-w-0">
          <h1 className="font-serif italic text-[28px] sm:text-[34px] text-obsidian leading-tight mb-4 break-words">
            {outfit.name}
          </h1>

          <div className="flex flex-wrap items-center gap-2 mb-6">
            <Tag variant="occasion">{outfit.occasion}</Tag>
            {outfit.weather && <Tag variant="weather">{outfit.weather}</Tag>}
            <span className="inline-flex items-center gap-1.5 bg-sapphire-light rounded px-2.5 py-[5px]">
              <Sparkles className="h-3 w-3 text-sapphire" />
              <span className="text-[11px] font-sans font-medium text-sapphire">
                {outfit.confidence}% match
              </span>
            </span>
          </div>

          <div className="bg-parchment mb-5" style={{ height: "0.5px" }} />

          <p className="text-[11px] font-sans font-normal text-stone tracking-[0.06em] mb-4">
            Items in this outfit
          </p>
          <div className="space-y-3.5 mb-6">
            {outfit.items.length > 0 ? (
              outfit.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <button
                    onClick={() => toggleItem(item.id)}
                    className={cn(
                      "w-4 h-4 rounded flex items-center justify-center flex-shrink-0 transition-colors",
                      checkedItems.includes(item.id)
                        ? "bg-emerald"
                        : "bg-white"
                    )}
                    style={{
                      border: checkedItems.includes(item.id)
                        ? "none"
                        : "1px solid #E5E3DC",
                    }}
                    aria-label={`Toggle ${item.name}`}
                  >
                    {checkedItems.includes(item.id) && (
                      <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />
                    )}
                  </button>
                  <div
                    className="w-10 h-10 bg-ivory rounded-md flex items-center justify-center flex-shrink-0 overflow-hidden"
                    style={{ border }}
                  >
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Shirt className="h-4 w-4 text-stone" strokeWidth={1.5} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-sans text-obsidian truncate">
                      {item.name}
                    </p>
                    <p className="text-[11px] font-sans font-light text-stone">
                      {item.category}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-[13px] font-sans font-light text-stone">
                No items listed.
              </p>
            )}
          </div>

          <div className="bg-parchment mb-6" style={{ height: "0.5px" }} />

          <div
            className="pl-4 mb-8"
            style={{ borderLeft: "3px solid #0F7B6F" }}
          >
            <h3 className="font-serif italic text-[16px] text-obsidian mb-2">
              Why this works
            </h3>
            <p className="text-[13px] font-sans font-light text-stone leading-[1.7]">
              {outfit.notes ||
                "This outfit balances proportion and colour harmony, creating a cohesive look suited to your style profile and the selected occasion."}
            </p>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full h-12 flex items-center justify-center gap-2 bg-obsidian text-ivory text-[13px] font-sans font-medium tracking-[0.02em] rounded-lg hover:bg-obsidian/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Heart className={cn("h-4 w-4", isFav && "fill-current")} />
              {isFav ? "Saved" : "Save outfit"}
            </button>

            {/* Community sharing. The outfit object below is the record loaded
                from /outfits/:id, so its real id is what gets published. */}
            <ShareOotdButton
              outfit={outfit}
              isFavourite={isFav}
              onSaveOutfit={ensureSaved}
              saving={saving}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
