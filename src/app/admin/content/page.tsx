"use client";

import React, { useState } from "react";
import { Save, FileText } from "lucide-react";
import api from "@/lib/api";
import toast from "react-hot-toast";

const border = "0.5px solid #E5E3DC";

const sections = [
  {
    key: "heroHeading",
    label: "Hero heading",
    desc: "Main headline on the login page.",
    defaultValue: "Dress with intention.",
  },
  {
    key: "heroSubtext",
    label: "Hero subtext",
    desc: "Supporting text below the headline.",
    defaultValue:
      "StyleQuest uses AI to curate outfits from your wardrobe, matching your mood, occasion, and personal aesthetic.",
  },
  {
    key: "onboardingWelcome",
    label: "Onboarding welcome",
    desc: "Welcome message shown at the start of onboarding.",
    defaultValue: "Welcome to StyleQuest. Let us learn your style.",
  },
  {
    key: "chatPlaceholder",
    label: "AI stylist placeholder",
    desc: "Placeholder text for the AI chat input.",
    defaultValue: "Ask your stylist anything...",
  },
];

export default function AdminContentPage() {
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(sections.map((s) => [s.key, s.defaultValue]))
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put("/admin/content", values);
      toast.success("Content saved");
    } catch {
      toast.error("Could not save content");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <FileText className="h-5 w-5 text-stone" />
          <h1 className="font-serif italic text-[36px] text-obsidian leading-none">Content</h1>
        </div>
        <p className="text-[13px] font-sans font-light text-stone">
          Manage static copy across the application.
        </p>
      </div>

      <div className="space-y-5">
        {sections.map((section) => (
          <div key={section.key} className="bg-white rounded-xl p-6" style={{ border }}>
            <label className="text-[11px] font-sans font-normal text-stone tracking-[0.08em] block mb-0.5">
              {section.label}
            </label>
            <p className="text-[12px] font-sans font-light text-stone mb-3">{section.desc}</p>
            <textarea
              value={values[section.key]}
              onChange={(e) =>
                setValues((prev) => ({ ...prev, [section.key]: e.target.value }))
              }
              rows={3}
              className="w-full rounded-lg p-3.5 text-[13px] font-sans font-light text-obsidian resize-none focus:outline-none focus:shadow-[0_0_0_3px_rgba(15,123,111,0.15)]"
              style={{ border }}
            />
            <p className="text-[11px] font-sans text-stone mt-1.5">
              {values[section.key].length} characters
            </p>
          </div>
        ))}

        <button
          onClick={handleSave}
          disabled={saving}
          className="h-11 px-6 bg-obsidian text-ivory text-[13px] font-sans font-medium rounded-lg hover:bg-obsidian/90 transition-colors disabled:opacity-40 flex items-center gap-2"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save content"}
        </button>
      </div>
    </div>
  );
}
