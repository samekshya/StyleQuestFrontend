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
}

export const Dropdown = ({
  options,
  value,
  onChange,
  placeholder = "Select...",
  className,
  disabled,
  label,
  error,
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
        <label className="block text-sm font-medium text-[#111518] mb-1.5">
          {label}
        </label>
      )}
      <div ref={ref}>
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className={cn(
            "flex items-center justify-between w-full rounded-lg border bg-[#F3F4F6] px-3 py-2.5 text-sm transition-colors",
            "focus:outline-none",
            isOpen
              ? "border-emerald bg-white"
              : "border-[#E5E7EB] hover:border-emerald/50",
            error && "border-ruby",
            disabled && "opacity-50 cursor-not-allowed"
          )}
        >
          <span
            className={
              !selectedOption ? "text-[#9CA3AF]" : "text-[#111518]"
            }
          >
            {selectedOption?.label || placeholder}
          </span>
          <ChevronDown
            className={cn(
              "h-4 w-4 text-[#9CA3AF] transition-transform flex-shrink-0",
              isOpen && "rotate-180"
            )}
          />
        </button>
        {isOpen && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#E5E7EB] rounded-lg shadow-lg z-30 overflow-hidden max-h-60 overflow-y-auto">
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={cn(
                  "w-full text-left flex items-center justify-between px-3 py-2.5 text-sm hover:bg-[#F3F4F6] transition-colors",
                  value === option.value
                    ? "text-emerald font-medium"
                    : "text-[#111518]"
                )}
              >
                <span className="flex items-center gap-2">
                  {option.icon}
                  {option.label}
                </span>
                {value === option.value && (
                  <Check className="h-3.5 w-3.5 text-emerald" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-ruby">{error}</p>}
    </div>
  );
};
