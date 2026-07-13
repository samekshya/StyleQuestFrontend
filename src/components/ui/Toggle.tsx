"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
}

export const Toggle = ({
  checked,
  onChange,
  label,
  description,
  disabled,
}: ToggleProps) => {
  return (
    <label
      className={cn(
        "flex items-start gap-3",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
      )}
    >
      <div className="relative mt-0.5 flex-shrink-0">
        <input
          type="checkbox"
          className="sr-only"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          disabled={disabled}
        />
        <div
          className={cn(
            "w-10 h-[22px] rounded-[11px] transition-colors duration-200",
            checked ? "bg-obsidian" : "bg-parchment"
          )}
        >
          <div
            className={cn(
              "absolute top-0.5 w-[18px] h-[18px] bg-white rounded-full transition-transform duration-200",
              checked ? "translate-x-[20px]" : "translate-x-0.5"
            )}
          />
        </div>
      </div>
      {(label || description) && (
        <div className="flex-1">
          {label && (
            <p className="text-[13px] font-sans font-medium text-obsidian">
              {label}
            </p>
          )}
          {description && (
            <p className="text-[12px] font-sans font-light text-stone mt-0.5">
              {description}
            </p>
          )}
        </div>
      )}
    </label>
  );
};
