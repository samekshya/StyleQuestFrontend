"use client";

import React, { useState } from "react";
import { Settings, Save } from "lucide-react";
import { Toggle } from "@/components/ui/Toggle";
import api from "@/lib/api";
import toast from "react-hot-toast";

const border = "0.5px solid #E5E3DC";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState({
    maintenanceMode: false,
    newSignupsEnabled: true,
    googleAuthEnabled: true,
    emailNotifications: true,
    maxUploadSizeMB: 10,
    maxWardrobeItems: 200,
    maxOutfitsPerUser: 500,
  });
  const [saving, setSaving] = useState(false);

  const update = (key: string) => (val: boolean) =>
    setSettings((prev) => ({ ...prev, [key]: val }));

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put("/admin/settings", settings);
      toast.success("Settings saved");
    } catch {
      toast.error("Could not save settings");
    } finally {
      setSaving(false);
    }
  };

  const toggleRows = [
    {
      key: "maintenanceMode",
      label: "Maintenance mode",
      desc: "Disable public access while you deploy updates.",
      danger: true,
    },
    {
      key: "newSignupsEnabled",
      label: "New signups",
      desc: "Allow new users to create accounts.",
    },
    {
      key: "googleAuthEnabled",
      label: "Google OAuth",
      desc: "Enable sign in with Google button.",
    },
    {
      key: "emailNotifications",
      label: "Email notifications",
      desc: "Send transactional emails to users.",
    },
  ];

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Settings className="h-5 w-5 text-stone" />
          <h1 className="font-serif italic text-[36px] text-obsidian leading-none">Settings</h1>
        </div>
        <p className="text-[13px] font-sans font-light text-stone">
          Global application configuration.
        </p>
      </div>

      <div className="space-y-5">
        <div className="bg-white rounded-xl overflow-hidden" style={{ border }}>
          {toggleRows.map((row, i, arr) => (
            <div
              key={row.key}
              className="flex items-center justify-between px-6 py-4"
              style={i < arr.length - 1 ? { borderBottom: border } : undefined}
            >
              <div>
                <p className={`text-[13px] font-sans font-medium ${row.danger ? "text-ruby" : "text-obsidian"}`}>
                  {row.label}
                </p>
                <p className="text-[12px] font-sans font-light text-stone mt-0.5">{row.desc}</p>
              </div>
              <Toggle
                checked={settings[row.key as keyof typeof settings] as boolean}
                onChange={update(row.key)}
              />
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl p-6" style={{ border }}>
          <h2 className="font-serif italic text-[20px] text-obsidian mb-5">Limits</h2>
          <div className="space-y-4">
            {[
              { key: "maxUploadSizeMB", label: "Max upload size (MB)", min: 1, max: 50 },
              { key: "maxWardrobeItems", label: "Max wardrobe items per user", min: 10, max: 1000 },
              { key: "maxOutfitsPerUser", label: "Max outfits per user", min: 50, max: 5000 },
            ].map((field) => (
              <div key={field.key}>
                <label className="text-[11px] font-sans font-normal text-stone tracking-[0.08em] block mb-2">
                  {field.label}
                </label>
                <input
                  type="number"
                  min={field.min}
                  max={field.max}
                  value={settings[field.key as keyof typeof settings] as number}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, [field.key]: parseInt(e.target.value) }))
                  }
                  className="h-10 w-full rounded-lg px-3 text-[13px] font-sans text-obsidian focus:outline-none focus:shadow-[0_0_0_3px_rgba(15,123,111,0.15)]"
                  style={{ border }}
                />
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="h-11 px-6 bg-obsidian text-ivory text-[13px] font-sans font-medium rounded-lg hover:bg-obsidian/90 transition-colors disabled:opacity-40 flex items-center gap-2"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save settings"}
        </button>
      </div>
    </div>
  );
}
