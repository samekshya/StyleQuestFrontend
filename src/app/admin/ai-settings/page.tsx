"use client";

import React, { useState } from "react";
import { Sparkles, Save } from "lucide-react";
import { Toggle } from "@/components/ui/Toggle";
import api from "@/lib/api";
import toast from "react-hot-toast";

const border = "0.5px solid #E5E3DC";

const models = [
  { id: "gemini-pro", label: "Gemini Pro", desc: "Best balance of speed and quality" },
  { id: "gemini-ultra", label: "Gemini Ultra", desc: "Highest accuracy, slower response" },
  { id: "gpt-4o", label: "GPT-4o", desc: "OpenAI fallback model" },
];

export default function AdminAISettingsPage() {
  const [selectedModel, setSelectedModel] = useState("gemini-pro");
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(1024);
  const [streamEnabled, setStreamEnabled] = useState(true);
  const [safetyFilter, setSafetyFilter] = useState(true);
  const [systemPrompt, setSystemPrompt] = useState(
    "You are StyleQuest, an expert AI fashion stylist. Suggest outfit combinations based on the user's wardrobe, preferences, and occasion. Be concise and practical."
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put("/admin/ai-settings", {
        model: selectedModel,
        temperature,
        maxTokens,
        streamEnabled,
        safetyFilter,
        systemPrompt,
      });
      toast.success("AI settings saved");
    } catch {
      toast.error("Could not save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Sparkles className="h-5 w-5 text-sapphire" />
          <h1 className="font-serif italic text-[36px] text-obsidian leading-none">AI settings</h1>
        </div>
        <p className="text-[13px] font-sans font-light text-stone">Configure the AI model and behaviour.</p>
      </div>

      <div className="space-y-5">
        <div className="bg-white rounded-xl p-6" style={{ border }}>
          <h2 className="font-serif italic text-[20px] text-obsidian mb-5">Model selection</h2>
          <div className="space-y-3">
            {models.map((m) => (
              <button
                key={m.id}
                onClick={() => setSelectedModel(m.id)}
                className="w-full text-left p-4 rounded-lg bg-white transition-all"
                style={{
                  border,
                  borderLeft:
                    selectedModel === m.id
                      ? "3px solid #0F7B6F"
                      : "3px solid #E5E3DC",
                }}
              >
                <p className={`text-[13px] font-sans font-medium ${selectedModel === m.id ? "text-emerald" : "text-obsidian"}`}>
                  {m.label}
                </p>
                <p className="text-[12px] font-sans font-light mt-0.5 text-stone">
                  {m.desc}
                </p>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl p-6" style={{ border }}>
          <h2 className="font-serif italic text-[20px] text-obsidian mb-5">Parameters</h2>
          <div className="space-y-5">
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-[11px] font-sans font-normal text-stone tracking-[0.08em]">
                  Temperature
                </label>
                <span className="text-[12px] font-sans text-obsidian">{temperature}</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="w-full accent-emerald h-1 rounded-full"
              />
              <div className="flex justify-between mt-1">
                <span className="text-[10px] font-sans text-stone">Precise</span>
                <span className="text-[10px] font-sans text-stone">Creative</span>
              </div>
            </div>
            <div>
              <label className="text-[11px] font-sans font-normal text-stone tracking-[0.08em] block mb-2">
                Max tokens
              </label>
              <input
                type="number"
                value={maxTokens}
                onChange={(e) => setMaxTokens(parseInt(e.target.value))}
                min={256}
                max={4096}
                step={256}
                className="h-10 w-full rounded-lg px-3 text-[13px] font-sans text-obsidian focus:outline-none focus:shadow-[0_0_0_3px_rgba(15,123,111,0.15)]"
                style={{ border }}
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl overflow-hidden" style={{ border }}>
          {[
            { label: "Streaming responses", desc: "Stream AI output token by token for faster perceived response.", value: streamEnabled, set: setStreamEnabled },
            { label: "Safety filters", desc: "Apply content moderation to AI outputs.", value: safetyFilter, set: setSafetyFilter },
          ].map((row, i, arr) => (
            <div
              key={row.label}
              className="flex items-center justify-between px-6 py-4"
              style={i < arr.length - 1 ? { borderBottom: border } : undefined}
            >
              <div>
                <p className="text-[13px] font-sans font-medium text-obsidian">{row.label}</p>
                <p className="text-[12px] font-sans font-light text-stone mt-0.5">{row.desc}</p>
              </div>
              <Toggle checked={row.value} onChange={row.set} />
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl p-6" style={{ border }}>
          <h2 className="font-serif italic text-[20px] text-obsidian mb-3">System prompt</h2>
          <textarea
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            rows={5}
            className="w-full rounded-lg p-3.5 text-[13px] font-sans font-light text-obsidian resize-none focus:outline-none focus:shadow-[0_0_0_3px_rgba(15,123,111,0.15)]"
            style={{ border }}
          />
          <p className="text-[11px] font-sans text-stone mt-2">{systemPrompt.length} characters</p>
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
