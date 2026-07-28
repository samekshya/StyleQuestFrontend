"use client";

import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  Tag as TagIcon,
  Layers,
  Palette,
  ShoppingBag,
  DollarSign,
  Check,
} from "lucide-react";
import { useWardrobe } from "@/hooks/useWardrobe";
import { WardrobeItemCard } from "@/components/features/WardrobeItemCard";
import { WardrobeItemSkeleton } from "@/components/ui/Skeleton";
import { wardrobeItemSchema } from "@/lib/validators";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

const categories = ["Top", "Bottom", "Shoes", "Outerwear", "Accessory", "Bag"];
const occasions = ["Casual", "Work", "College", "Date Night", "Gym", "Formal"];
const seasons = ["Spring", "Summer", "Autumn", "Winter"];

const border = "0.5px solid #E5E3DC";

export default function WardrobePage() {
  const { items, loading, addItem, deleteItem } = useWardrobe();
  // Defence in depth: useWardrobe already unwraps the { count, items } envelope
  // and always holds an array, but the grid must never call .map on whatever a
  // future API change hands back.
  const wardrobeItems = Array.isArray(items) ? items : [];
  const [form, setForm] = useState({
    name: "",
    category: "",
    colour: "",
    occasion: "",
    price: "",
    seasons: [] as string[],
  });
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const onDrop = useCallback((accepted: File[]) => {
    const f = accepted[0];
    if (f) {
      setFile(f);
      setPreview(URL.createObjectURL(f));
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    maxFiles: 1,
  });

  const toggleSeason = (s: string) =>
    setForm((f) => ({
      ...f,
      seasons: f.seasons.includes(s)
        ? f.seasons.filter((x) => x !== s)
        : [...f.seasons, s],
    }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // SECURITY: frontend input validation with Zod before anything is sent.
    const parsed = wardrobeItemSchema.safeParse({
      name: form.name,
      category: form.category,
      colour: form.colour,
      price: form.price ? Number(form.price) : undefined,
    });
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0]);
        if (!errs[key]) errs[key] = issue.message;
      }
      setFieldErrors(errs);
      toast.error("Please check the highlighted fields");
      return;
    }
    setFieldErrors({});
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("category", form.category);
      fd.append("colour", form.colour);
      fd.append("occasion", form.occasion);
      if (form.price) fd.append("price", form.price);
      form.seasons.forEach((s) => fd.append("seasons[]", s));
      if (file) fd.append("image", file);
      await addItem(fd);
      setForm({
        name: "",
        category: "",
        colour: "",
        occasion: "",
        price: "",
        seasons: [],
      });
      setFile(null);
      setPreview(null);
    } finally {
      setSaving(false);
    }
  };

  const fieldClass =
    "w-full h-12 bg-white rounded-lg text-[13px] font-sans font-light text-obsidian pl-10 pr-3.5 placeholder:text-stone/50 focus:outline-none focus:shadow-[0_0_0_3px_rgba(15,123,111,0.15)] focus:border-emerald transition-all";
  const iconClass =
    "absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone pointer-events-none z-10";

  return (
    <div className="flex gap-8 items-start">
      <div className="w-[360px] flex-shrink-0">
        <div
          className="bg-white rounded-xl p-6 sticky top-24"
          style={{ border }}
        >
          <h2 className="font-serif italic text-[22px] text-obsidian mb-5">
            Add item
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div
              {...getRootProps()}
              className={cn(
                "h-[160px] rounded-xl flex flex-col items-center justify-center cursor-pointer transition-colors overflow-hidden",
                isDragActive ? "bg-emerald-light" : "bg-white"
              )}
              style={{
                border: isDragActive
                  ? "1.5px dashed #0F7B6F"
                  : "1.5px dashed #E5E3DC",
              }}
            >
              <input {...getInputProps()} />
              {preview ? (
                <img
                  src={preview}
                  alt="Preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <>
                  <Upload className="h-7 w-7 text-stone mb-2.5" strokeWidth={1.5} />
                  <p className="text-[12px] font-sans font-light text-stone mb-0.5">
                    {isDragActive
                      ? "Drop here"
                      : "Drag and drop or click to upload"}
                  </p>
                  <p className="text-[11px] font-sans font-light text-stone/70">
                    JPG, PNG up to 10MB
                  </p>
                </>
              )}
            </div>

            <div>
              <div className="relative">
                <TagIcon className={iconClass} />
                <input
                  value={form.name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, name: e.target.value }))
                  }
                  placeholder="Item name"
                  className={fieldClass}
                  style={{ border }}
                />
              </div>
              {fieldErrors.name && (
                <p className="mt-1 text-[11px] font-sans text-stone">
                  {fieldErrors.name}
                </p>
              )}
            </div>

            <div>
              <div className="relative">
                <Layers className={iconClass} />
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, category: e.target.value }))
                  }
                  className={cn(fieldClass, "appearance-none cursor-pointer")}
                  style={{ border }}
                >
                  <option value="">Category</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              {fieldErrors.category && (
                <p className="mt-1 text-[11px] font-sans text-stone">
                  {fieldErrors.category}
                </p>
              )}
            </div>

            <div>
              <div className="relative">
                <Palette className={iconClass} />
                <input
                  value={form.colour}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, colour: e.target.value }))
                  }
                  placeholder="Colour"
                  className={fieldClass}
                  style={{ border }}
                />
              </div>
              {fieldErrors.colour && (
                <p className="mt-1 text-[11px] font-sans text-stone">
                  {fieldErrors.colour}
                </p>
              )}
            </div>

            <div>
              <p className="text-[11px] font-sans font-normal text-stone tracking-[0.08em] mb-2">
                Season
              </p>
              <div className="grid grid-cols-2 gap-2">
                {seasons.map((s) => {
                  const selected = form.seasons.includes(s);
                  return (
                    <label
                      key={s}
                      className="flex items-center gap-2.5 h-10 px-3 rounded-lg cursor-pointer bg-white transition-colors hover:bg-ivory"
                      style={{ border }}
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleSeason(s)}
                        className="sr-only"
                      />
                      <span
                        className={cn(
                          "w-4 h-4 rounded flex items-center justify-center flex-shrink-0 transition-colors",
                          selected ? "bg-emerald" : "bg-white"
                        )}
                        style={{
                          border: selected ? "none" : "1px solid #E5E3DC",
                        }}
                      >
                        {selected && (
                          <Check className="h-3 w-3 text-white" strokeWidth={3} />
                        )}
                      </span>
                      <span
                        className={cn(
                          "text-[12px] font-sans",
                          selected
                            ? "text-emerald font-normal"
                            : "text-stone font-light"
                        )}
                      >
                        {s}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="relative">
              <ShoppingBag className={iconClass} />
              <select
                value={form.occasion}
                onChange={(e) =>
                  setForm((f) => ({ ...f, occasion: e.target.value }))
                }
                className={cn(fieldClass, "appearance-none cursor-pointer")}
                style={{ border }}
              >
                <option value="">Occasion</option>
                {occasions.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="relative">
                <DollarSign className={iconClass} />
                <input
                  value={form.price}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, price: e.target.value }))
                  }
                  type="number"
                  placeholder="Purchase price (optional)"
                  className={fieldClass}
                  style={{ border }}
                />
              </div>
              {fieldErrors.price && (
                <p className="mt-1 text-[11px] font-sans text-stone">
                  {fieldErrors.price}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full h-12 bg-obsidian text-ivory text-[13px] font-sans font-medium tracking-[0.02em] rounded-lg hover:bg-obsidian/90 transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
            >
              {saving ? (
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
                "Add to wardrobe"
              )}
            </button>
          </form>
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between mb-6">
          <h2 className="font-serif italic text-[22px] text-obsidian">
            Your wardrobe
          </h2>
          {!loading && (
            <span className="text-[12px] font-sans font-light text-stone">
              {wardrobeItems.length}{" "}
              {wardrobeItems.length === 1 ? "item" : "items"}
            </span>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-3 gap-5">
            {Array.from({ length: 9 }).map((_, i) => (
              <WardrobeItemSkeleton key={i} />
            ))}
          </div>
        ) : wardrobeItems.length === 0 ? (
          <div className="text-center py-20">
            <p className="font-serif italic text-[22px] text-obsidian mb-2">
              Your wardrobe is empty
            </p>
            <p className="text-[13px] font-sans font-light text-stone">
              Add your first item using the form on the left.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-5">
            {wardrobeItems.map((item) => (
              <WardrobeItemCard
                key={item.id}
                item={item}
                onDelete={deleteItem}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
