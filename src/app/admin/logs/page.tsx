"use client";

import React, { useEffect, useState } from "react";
import { RefreshCw, AlertCircle, Info, CheckCircle, AlertTriangle } from "lucide-react";
import api from "@/lib/api";
import toast from "react-hot-toast";

const border = "0.5px solid #E5E3DC";

type LogLevel = "info" | "warn" | "error" | "success";

interface LogEntry {
  id: string;
  level: LogLevel;
  message: string;
  timestamp: string;
  meta?: string;
}

const levelConfig: Record<LogLevel, { icon: React.ElementType; color: string; bg: string }> = {
  info: { icon: Info, color: "text-sapphire", bg: "bg-sapphire-light" },
  warn: { icon: AlertTriangle, color: "text-amber-600", bg: "bg-amber-50" },
  error: { icon: AlertCircle, color: "text-ruby", bg: "bg-ruby-light" },
  success: { icon: CheckCircle, color: "text-emerald", bg: "bg-emerald-light" },
};

export default function AdminLogsPage() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [levelFilter, setLevelFilter] = useState<LogLevel | "all">("all");

  const fetchLogs = () => {
    setLoading(true);
    api
      .get<LogEntry[]>("/admin/logs")
      .then((r) => setLogs(r.data))
      .catch(() => toast.error("Could not load logs"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filtered =
    levelFilter === "all" ? logs : logs.filter((l) => l.level === levelFilter);

  return (
    <div>
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="font-serif italic text-[36px] text-obsidian leading-none mb-1">Logs</h1>
          <p className="text-[13px] font-sans font-light text-stone">System activity and error log.</p>
        </div>
        <button
          onClick={fetchLogs}
          className="h-9 px-4 flex items-center gap-2 rounded-lg text-[12px] font-sans text-stone hover:bg-parchment/30 transition-colors"
          style={{ border }}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      <div className="flex items-center gap-2 mb-6">
        {(["all", "info", "warn", "error", "success"] as const).map((level) => (
          <button
            key={level}
            onClick={() => setLevelFilter(level)}
            className={`h-8 px-3.5 rounded-lg text-[11px] font-sans font-medium capitalize tracking-[0.04em] transition-all ${
              levelFilter === level
                ? "bg-obsidian text-ivory"
                : "bg-white text-stone hover:bg-parchment/30"
            }`}
            style={{ border: levelFilter === level ? "1px solid #0D0D0B" : border }}
          >
            {level}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl overflow-hidden" style={{ border }}>
        {loading ? (
          Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="px-5 py-4 flex items-center gap-4"
              style={{ borderBottom: border }}
            >
              <div className="w-6 h-6 rounded bg-parchment/70 animate-pulse" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3 bg-parchment/70 rounded w-2/3 animate-pulse" />
                <div className="h-2.5 bg-parchment/50 rounded w-1/3 animate-pulse" />
              </div>
            </div>
          ))
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-[13px] font-sans font-light text-stone">No log entries.</p>
          </div>
        ) : (
          filtered.map((log, i) => {
            const { icon: Icon, color, bg } = levelConfig[log.level];
            return (
              <div
                key={log.id}
                className="px-5 py-4 flex items-start gap-4 hover:bg-ivory/40 transition-colors"
                style={i < filtered.length - 1 ? { borderBottom: border } : undefined}
              >
                <div className={`w-7 h-7 rounded-lg ${bg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                  <Icon className={`h-3.5 w-3.5 ${color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-sans text-obsidian leading-snug">{log.message}</p>
                  {log.meta && (
                    <p className="text-[11px] font-sans font-light text-stone mt-0.5 truncate">{log.meta}</p>
                  )}
                </div>
                <p className="text-[11px] font-sans text-stone flex-shrink-0 mt-0.5">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
