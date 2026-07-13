import React from "react";
import { cn } from "@/lib/utils";

type TagVariant =
  | "occasion"
  | "weather"
  | "ai"
  | "category"
  | "emerald"
  | "sapphire"
  | "teal"
  | "ruby"
  | "stone";

interface TagProps {
  children: React.ReactNode;
  variant?: TagVariant;
  className?: string;
  icon?: React.ReactNode;
}

export const Tag = ({
  children,
  variant = "category",
  className,
  icon,
}: TagProps) => {
  const variants: Record<TagVariant, string> = {
    occasion: "bg-emerald-light text-emerald",
    weather: "bg-teal-light text-teal",
    ai: "bg-sapphire-light text-sapphire",
    category: "bg-parchment/60 text-stone",
    emerald: "bg-emerald-light text-emerald",
    sapphire: "bg-sapphire-light text-sapphire",
    teal: "bg-teal-light text-teal",
    ruby: "bg-ruby-light text-ruby",
    stone: "bg-parchment/60 text-stone",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2.5 py-[5px] rounded-full text-[11px] font-sans font-medium",
        variants[variant],
        className
      )}
    >
      {icon && (
        <span className="flex-shrink-0 [&>svg]:h-3 [&>svg]:w-3">{icon}</span>
      )}
      {children}
    </span>
  );
};
