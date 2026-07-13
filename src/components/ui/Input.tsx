import React from "react";
import { cn } from "@/lib/utils";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onRightIconClick?: () => void;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      icon,
      rightIcon,
      onRightIconClick,
      className,
      ...props
    },
    ref
  ) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-[11px] font-sans font-normal text-stone tracking-[0.08em] mb-2">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone pointer-events-none flex-shrink-0">
              {icon}
            </span>
          )}
          <input
            ref={ref}
            className={cn(
              "w-full h-12 rounded-lg bg-white text-[13px] font-sans font-light text-obsidian placeholder:text-stone/50",
              "px-3.5 transition-all duration-150",
              "focus:outline-none focus:shadow-[0_0_0_3px_rgba(15,123,111,0.15)]",
              "disabled:opacity-40 disabled:cursor-not-allowed",
              !!icon && "pl-10",
              !!rightIcon && "pr-10",
              error
                ? "border border-ruby focus:border-ruby focus:shadow-[0_0_0_3px_rgba(196,49,75,0.12)]"
                : "border-[0.5px] border-parchment focus:border-emerald",
              className
            )}
            {...props}
          />
          {rightIcon && (
            <span
              className={cn(
                "absolute right-3.5 top-1/2 -translate-y-1/2 text-stone",
                onRightIconClick &&
                  "cursor-pointer hover:text-obsidian transition-colors"
              )}
              onClick={onRightIconClick}
            >
              {rightIcon}
            </span>
          )}
        </div>
        {error && (
          <p className="mt-1.5 text-[11px] font-sans text-ruby">{error}</p>
        )}
        {hint && !error && (
          <p className="mt-1.5 text-[11px] font-sans text-stone">{hint}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
