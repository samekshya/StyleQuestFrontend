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
      <div className="relative mt-0.5">
        <input
          type="checkbox"
          className="sr-only"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          disabled={disabled}
        />
        <div
          className={cn(
            "w-11 h-6 rounded-full transition-colors duration-200",
            checked ? "bg-emerald" : "bg-gray-200"
          )}
        >
          <div
            className={cn(
              "absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200",
              checked ? "translate-x-6" : "translate-x-1"
            )}
          />
        </div>
      </div>
      {(label || description) && (
        <div className="flex-1">
          {label && (
            <p className="text-sm font-medium text-[#111518]">{label}</p>
          )}
          {description && (
            <p className="text-xs text-[#9CA3AF] mt-0.5">{description}</p>
          )}
        </div>
      )}
    </label>
  );
};
