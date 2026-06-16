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
    { label, error, hint, icon, rightIcon, onRightIconClick, className, ...props },
    ref
  ) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-[#111518] mb-1.5">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] pointer-events-none">
              {icon}
            </span>
          )}
          <input
            ref={ref}
            className={cn(
              "w-full rounded-lg border border-[#E5E7EB] bg-[#F3F4F6] px-3 py-2.5 text-sm text-[#111518] placeholder:text-[#9CA3AF]",
              "focus:outline-none focus:border-emerald focus:bg-white transition-all duration-200",
              icon && "pl-10",
              rightIcon && "pr-10",
              error && "border-ruby focus:border-ruby",
              className
            )}
            {...props}
          />
          {rightIcon && (
            <span
              className={cn(
                "absolute right-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]",
                onRightIconClick && "cursor-pointer hover:text-[#6B7280]"
              )}
              onClick={onRightIconClick}
            >
              {rightIcon}
            </span>
          )}
        </div>
        {error && <p className="mt-1 text-xs text-ruby">{error}</p>}
        {hint && !error && (
          <p className="mt-1 text-xs text-[#9CA3AF]">{hint}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
