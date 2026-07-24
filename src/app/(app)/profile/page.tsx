"use client";

import React, { useState } from "react";
import {
  User,
  Mail,
  Phone,
  Briefcase,
  MapPin,
  Ruler,
  Tag as TagIcon,
  Calendar,
  Wallet,
} from "lucide-react";
import { useAuthContext } from "@/context/AuthContext";
import { updateProfile, savePreferences } from "@/lib/auth";
import { DeleteConfirmModal } from "@/components/ui/Modal";
import { Dropdown } from "@/components/ui/Dropdown";
import { MfaSettings } from "@/components/features/MfaSettings";
import { getInitials } from "@/lib/utils";
import { sanitize } from "@/lib/sanitize";
import api from "@/lib/api";
import toast from "react-hot-toast";

const border = "0.5px solid #E5E3DC";

const ageRanges = ["18-24", "25-34", "35-44", "45+"].map((v) => ({
  value: v,
  label: v.replace("-", " to ").replace("+", " and above"),
}));
const sizes = ["XS", "S", "M", "L", "XL", "XXL"].map((s) => ({
  value: s,
  label: s,
}));
const budgets = [
  { value: "budget", label: "Budget-friendly" },
  { value: "mid-range", label: "Mid-range" },
  { value: "premium", label: "Premium" },
];

export default function ProfilePage() {
  const { user, setUser, logout } = useAuthContext();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    occupation: user?.occupation || "",
  });
  const [prefs, setPrefs] = useState({
    ageRange: user?.preferences?.ageRange || "",
    height: user?.preferences?.height || "",
    size: user?.preferences?.size || "",
    location: user?.preferences?.location || "",
    budget: user?.preferences?.budget || "",
  });
  const [saving, setSaving] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await updateProfile(form);
      setUser(updated);
      setEditing(false);
      toast.success("Profile updated");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleSavePrefs = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPrefs(true);
    try {
      await savePreferences(prefs);
      toast.success("Preferences saved");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete("/user/account");
      logout();
      toast.success("Account deleted");
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  const inputClass =
    "w-full h-12 bg-white rounded-lg text-[13px] font-sans font-light text-obsidian pl-10 pr-3.5 placeholder:text-stone/50 focus:outline-none focus:shadow-[0_0_0_3px_rgba(15,123,111,0.15)] focus:border-emerald transition-all disabled:opacity-60 disabled:cursor-not-allowed";
  const iconClass =
    "absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone pointer-events-none";

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif italic text-[36px] text-obsidian leading-none mb-2.5">
          Profile
        </h1>
        <p className="text-[13px] font-sans font-light text-stone">
          Manage your personal information and style preferences.
        </p>
      </div>

      <div className="flex gap-8 items-start">
        <div className="flex-1 min-w-0 space-y-5">
          <div className="bg-white rounded-xl p-6" style={{ border }}>
            <div className="flex items-center gap-5 mb-6">
              <div className="w-20 h-20 rounded-full bg-obsidian flex items-center justify-center flex-shrink-0">
                <span className="font-serif text-[28px] text-ivory">
                  {user ? getInitials(user.name) : "SQ"}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                {/* SECURITY: XSS sanitization on user-originated content */}
                <p className="font-serif italic text-[20px] text-obsidian truncate">
                  {sanitize(user?.name || "")}
                </p>
                <p className="text-[12px] font-sans font-light text-stone truncate">
                  {sanitize(user?.email || "")}
                </p>
              </div>
              <button
                onClick={() => setEditing((e) => !e)}
                className="text-[12px] font-sans font-medium text-emerald hover:text-emerald-dark transition-colors flex-shrink-0"
              >
                {editing ? "Cancel" : "Edit profile"}
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="relative">
                <User className={iconClass} />
                <input
                  value={form.name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, name: e.target.value }))
                  }
                  disabled={!editing}
                  placeholder="Full name"
                  className={inputClass}
                  style={{ border }}
                />
              </div>
              <div className="relative">
                <Mail className={iconClass} />
                <input
                  value={form.email}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, email: e.target.value }))
                  }
                  disabled={!editing}
                  type="email"
                  placeholder="Email address"
                  className={inputClass}
                  style={{ border }}
                />
              </div>
              <div className="relative">
                <Phone className={iconClass} />
                <input
                  value={form.phone}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, phone: e.target.value }))
                  }
                  disabled={!editing}
                  placeholder="Phone number"
                  className={inputClass}
                  style={{ border }}
                />
              </div>
              <div className="relative">
                <Briefcase className={iconClass} />
                <input
                  value={form.occupation}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, occupation: e.target.value }))
                  }
                  disabled={!editing}
                  placeholder="Profession"
                  className={inputClass}
                  style={{ border }}
                />
              </div>
              {editing && (
                <button
                  type="submit"
                  disabled={saving}
                  className="h-12 px-6 bg-obsidian text-ivory text-[13px] font-sans font-medium tracking-[0.02em] rounded-lg hover:bg-obsidian/90 transition-colors disabled:opacity-40"
                >
                  {saving ? "Saving" : "Save changes"}
                </button>
              )}
            </form>
          </div>

          <MfaSettings />

          <div className="bg-white rounded-xl p-6" style={{ border }}>
            <h2 className="font-serif italic text-[20px] text-obsidian mb-2">
              Delete account
            </h2>
            <p className="text-[13px] font-sans font-light text-stone mb-4">
              Permanently delete your account and all associated data.
            </p>
            <button
              onClick={() => setDeleteOpen(true)}
              className="h-10 px-5 bg-white rounded-lg text-[13px] font-sans font-medium text-ruby hover:bg-ruby-light transition-colors"
              style={{ border: "1px solid #C4314B" }}
            >
              Delete my account
            </button>
          </div>
        </div>

        <div className="w-[380px] flex-shrink-0">
          <div className="bg-white rounded-xl p-6" style={{ border }}>
            <h2 className="font-serif italic text-[20px] text-obsidian mb-5">
              Style preferences
            </h2>
            <form onSubmit={handleSavePrefs} className="space-y-4">
              <Dropdown
                label="Age range"
                icon={<Calendar />}
                options={ageRanges}
                value={prefs.ageRange}
                onChange={(v) => setPrefs((p) => ({ ...p, ageRange: v }))}
                placeholder="Select age range"
              />
              <div>
                <p className="text-[11px] font-sans font-normal text-stone tracking-[0.08em] mb-2">
                  Height
                </p>
                <div className="relative">
                  <Ruler className={iconClass} />
                  <input
                    value={prefs.height}
                    onChange={(e) =>
                      setPrefs((p) => ({ ...p, height: e.target.value }))
                    }
                    placeholder="e.g. 5 ft 6 in"
                    className={inputClass}
                    style={{ border }}
                  />
                </div>
              </div>
              <Dropdown
                label="Size"
                icon={<TagIcon />}
                options={sizes}
                value={prefs.size}
                onChange={(v) => setPrefs((p) => ({ ...p, size: v }))}
                placeholder="Select size"
              />
              <div>
                <p className="text-[11px] font-sans font-normal text-stone tracking-[0.08em] mb-2">
                  Location
                </p>
                <div className="relative">
                  <MapPin className={iconClass} />
                  <input
                    value={prefs.location}
                    onChange={(e) =>
                      setPrefs((p) => ({ ...p, location: e.target.value }))
                    }
                    placeholder="City, Country"
                    className={inputClass}
                    style={{ border }}
                  />
                </div>
              </div>
              <Dropdown
                label="Budget preference"
                icon={<Wallet />}
                options={budgets}
                value={prefs.budget}
                onChange={(v) => setPrefs((p) => ({ ...p, budget: v }))}
                placeholder="Select budget"
              />
              <button
                type="submit"
                disabled={savingPrefs}
                className="w-full h-12 bg-obsidian text-ivory text-[13px] font-sans font-medium tracking-[0.02em] rounded-lg hover:bg-obsidian/90 transition-colors disabled:opacity-40"
              >
                {savingPrefs ? "Saving" : "Save preferences"}
              </button>
            </form>
          </div>
        </div>
      </div>

      <DeleteConfirmModal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete your account?"
        description="This will permanently remove your account, wardrobe, and outfit history. This cannot be undone."
      />
    </div>
  );
}
