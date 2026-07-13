"use client";

import React, { useState } from "react";
import { Shield, Download, Trash2 } from "lucide-react";
import { Toggle } from "@/components/ui/Toggle";
import { DeleteConfirmModal } from "@/components/ui/Modal";
import api from "@/lib/api";
import { useAuthContext } from "@/context/AuthContext";
import toast from "react-hot-toast";

const border = "0.5px solid #E5E3DC";

interface PrivacySettings {
  analyticsEnabled: boolean;
  personalisedAds: boolean;
  dataSharing: boolean;
  activityTracking: boolean;
}

export default function PrivacyPage() {
  const { logout } = useAuthContext();
  const [settings, setSettings] = useState<PrivacySettings>({
    analyticsEnabled: true,
    personalisedAds: false,
    dataSharing: false,
    activityTracking: true,
  });
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  const update = (key: keyof PrivacySettings) => async (val: boolean) => {
    setSettings((prev) => ({ ...prev, [key]: val }));
    try {
      await api.patch("/user/privacy", { [key]: val });
    } catch {
      setSettings((prev) => ({ ...prev, [key]: !val }));
      toast.error("Could not update setting");
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      await api.post("/user/export");
      toast.success("Your data export is ready");
    } catch {
      toast.error("Could not request export");
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteData = async () => {
    try {
      await api.delete("/user/data");
      logout();
      toast.success("All data deleted.");
    } catch {
      toast.error("Could not delete data");
    }
  };

  const privacyRows = [
    {
      key: "analyticsEnabled" as const,
      label: "Usage analytics",
      desc: "Help us improve StyleQuest by sharing anonymous usage data.",
    },
    {
      key: "personalisedAds" as const,
      label: "Personalised recommendations",
      desc: "Allow your style data to improve outfit recommendations.",
    },
    {
      key: "dataSharing" as const,
      label: "Third-party data sharing",
      desc: "Share anonymised data with fashion brand partners.",
    },
    {
      key: "activityTracking" as const,
      label: "Activity tracking",
      desc: "Track outfit usage for weekly reports and insights.",
    },
  ];

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Shield className="h-5 w-5 text-emerald" />
          <h1 className="font-serif italic text-[36px] text-obsidian leading-none">
            Privacy settings
          </h1>
        </div>
        <p className="text-[13px] font-sans font-light text-stone">
          Your data belongs to you. Control exactly how it is used.
        </p>
      </div>

      <div className="bg-white rounded-xl overflow-hidden mb-6" style={{ border }}>
        {privacyRows.map((row, i) => (
          <div
            key={row.key}
            className="flex items-center justify-between px-6 py-4"
            style={i < privacyRows.length - 1 ? { borderBottom: border } : undefined}
          >
            <div className="flex-1 min-w-0 mr-6">
              <p className="text-[13px] font-sans font-medium text-obsidian">
                {row.label}
              </p>
              <p className="text-[12px] font-sans font-light text-stone mt-0.5">
                {row.desc}
              </p>
            </div>
            <Toggle
              checked={settings[row.key]}
              onChange={update(row.key)}
            />
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl p-6 mb-5" style={{ border }}>
        <h2 className="font-serif italic text-[20px] text-obsidian mb-2">
          Your data
        </h2>
        <p className="text-[13px] font-sans font-light text-stone mb-5">
          Download a copy of everything StyleQuest holds about you, or permanently delete it.
        </p>
        <div className="flex gap-3">
          <button
            onClick={handleExport}
            disabled={exporting}
            className="h-10 px-5 flex items-center gap-2 rounded-lg text-[13px] font-sans text-obsidian hover:bg-parchment/30 transition-colors disabled:opacity-40"
            style={{ border }}
          >
            <Download className="h-4 w-4" />
            {exporting ? "Requesting..." : "Export my data"}
          </button>
          <button
            onClick={() => setDeleteOpen(true)}
            className="h-10 px-5 flex items-center gap-2 rounded-lg text-[13px] font-sans text-ruby hover:bg-ruby-light transition-colors"
            style={{ border: "0.5px solid #C4314B" }}
          >
            <Trash2 className="h-4 w-4" />
            Delete all data
          </button>
        </div>
      </div>

      <p className="text-[11px] font-sans text-stone">
        StyleQuest is GDPR compliant. Read our{" "}
        <span className="text-emerald cursor-pointer hover:underline">Privacy Policy</span>{" "}
        for full details.
      </p>

      <DeleteConfirmModal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDeleteData}
        title="Delete all your data?"
        description="This will permanently remove your wardrobe, outfits, and preferences from StyleQuest. This cannot be undone."
      />
    </div>
  );
}
