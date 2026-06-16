import React from "react";
import { cn } from "@/lib/utils";

type TagVariant =
  | "emerald"
  | "sapphire"
  | "ruby"
  | "teal"
  | "default"
  | "outline";

interface TagProps {
  children: React.ReactNode;
  variant?: TagVariant;
  className?: string;
  icon?: React.ReactNode;
}

export const Tag = ({
  children,
  variant = "default",
  className,
  icon,
}: TagProps) => {
  const variants: Record<TagVariant, string> = {
    emerald: "bg-emerald-light text-emerald",
    sapphire: "bg-sapphire-light text-sapphire",
    ruby: "bg-ruby-light text-ruby",
    teal: "bg-teal-light text-teal",
    default: "bg-[#F3F4F6] text-[#6B7280]",
    outline: "border border-[#E5E7EB] text-[#6B7280] bg-transparent",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium",
        variants[variant],
        className
      )}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
    </span>
  );
};
