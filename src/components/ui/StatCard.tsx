import React from "react";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    label: string;
    positive?: boolean;
  };
  className?: string;
  accent?: "emerald" | "sapphire" | "ruby" | "teal";
}

export const StatCard = ({
  title,
  value,
  icon,
  trend,
  className,
  accent = "emerald",
}: StatCardProps) => {
  const accentColors = {
    emerald: "text-emerald bg-emerald-light",
    sapphire: "text-sapphire bg-sapphire-light",
    ruby: "text-ruby bg-ruby-light",
    teal: "text-teal bg-teal-light",
  };

  return (
    <div
      className={cn(
        "bg-white border border-[#E5E7EB] rounded-xl p-5",
        className
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <p className="text-sm text-[#6B7280]">{title}</p>
        {icon && (
          <div
            className={cn(
              "w-9 h-9 rounded-lg flex items-center justify-center",
              accentColors[accent]
            )}
          >
            {icon}
          </div>
        )}
      </div>
      <p className="text-2xl font-semibold text-[#111518]">{value}</p>
      {trend && (
        <div
          className={cn(
            "flex items-center gap-1 mt-1.5 text-xs font-medium",
            trend.positive ? "text-teal" : "text-ruby"
          )}
        >
          {trend.positive ? (
            <TrendingUp className="h-3.5 w-3.5" />
          ) : (
            <TrendingDown className="h-3.5 w-3.5" />
          )}
          <span>
            {trend.positive ? "+" : ""}
            {trend.value}% {trend.label}
          </span>
        </div>
      )}
    </div>
  );
};
