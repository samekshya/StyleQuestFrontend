import React from "react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  valueColor?: "emerald" | "sapphire" | "ruby" | "obsidian" | "teal";
  subtitle?: string;
  className?: string;
}

export const StatCard = ({
  title,
  value,
  valueColor = "obsidian",
  subtitle,
  className,
}: StatCardProps) => {
  const valueColors: Record<string, string> = {
    emerald: "text-emerald",
    sapphire: "text-sapphire",
    ruby: "text-ruby",
    obsidian: "text-obsidian",
    teal: "text-teal",
  };

  return (
    <div
      className={cn("bg-white rounded-xl p-6", className)}
      style={{ border: "0.5px solid #E5E3DC" }}
    >
      <p
        className={cn(
          "font-serif italic text-5xl leading-none mb-2",
          valueColors[valueColor]
        )}
      >
        {value}
      </p>
      <p className="text-[12px] font-sans font-normal text-stone tracking-[0.04em]">
        {title}
      </p>
      {subtitle && (
        <p className="text-[12px] font-sans text-stone mt-1">{subtitle}</p>
      )}
    </div>
  );
};
