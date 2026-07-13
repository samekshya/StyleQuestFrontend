"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DropdownOption {
  label: string;
  value: string;
  icon?: React.ReactNode;
}

interface DropdownProps {
  options: DropdownOption[];
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Dropdown = ({
  options,
  value,
  onChange,
  placeholder = "Select",
  className,
  disabled,
  label,
  error,
  icon,
}: DropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find((o) => o.value === value);

  return (
    <div className={cn("relative", className)}>
      {label && (
        <label className="block text-[11px] font-sans font-normal text-stone tracking-[0.08em] mb-2">
          {label}
        </label>
      )}
      <div ref={ref}>
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={cn(
            "flex items-center justify-between w-full h-12 rounded-lg bg-white px-3.5 text-[13px] font-sans font-light transition-all duration-150",
            "focus:outline-none focus:shadow-[0_0_0_3px_rgba(15,123,111,0.15)]",
            disabled && "opacity-40 cursor-not-allowed"
          )}
          style={{
            border: error
              ? "1px solid #C4314B"
              : isOpen
              ? "0.5px solid #0F7B6F"
              : "0.5px solid #E5E3DC",
          }}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            {icon && (
              <span className="text-stone flex-shrink-0 [&>svg]:h-4 [&>svg]:w-4">
                {icon}
              </span>
            )}
            <span
              className={cn(
                "truncate",
                selectedOption ? "text-obsidian" : "text-stone/50"
              )}
            >
              {selectedOption?.label || placeholder}
            </span>
          </span>
          <ChevronDown
            className={cn(
              "h-4 w-4 text-stone transition-transform flex-shrink-0",
              isOpen && "rotate-180"
            )}
          />
        </button>
        {isOpen && (
          <div
            className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-lg z-30 overflow-hidden max-h-60 overflow-y-auto"
            style={{ border: "0.5px solid #E5E3DC" }}
          >
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={cn(
                  "w-full text-left flex items-center justify-between px-3.5 py-2.5 text-[13px] font-sans transition-colors hover:bg-ivory",
                  value === option.value
                    ? "text-emerald font-normal"
                    : "text-obsidian font-light"
                )}
              >
                <span className="flex items-center gap-2">
                  {option.icon}
                  {option.label}
                </span>
                {value === option.value && (
                  <Check className="h-3.5 w-3.5 text-emerald flex-shrink-0" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
      {error && (
        <p className="mt-1.5 text-[11px] font-sans text-ruby">{error}</p>
      )}
    </div>
  );
};
