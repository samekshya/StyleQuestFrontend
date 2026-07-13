import React from "react";
import { cn } from "@/lib/utils";

type ButtonVariant =
  | "primary"
  | "outlined"
  | "ghost"
  | "danger"
  | "dangerOutline"
  | "teal";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  fullWidth?: boolean;
}

export const Button = ({
  variant = "primary",
  size = "md",
  loading = false,
  icon,
  iconRight,
  children,
  className,
  disabled,
  fullWidth,
  ...props
}: ButtonProps) => {
  const base =
    "inline-flex items-center justify-center gap-2 font-sans font-medium tracking-[0.02em] rounded-lg transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed select-none";

  const variants: Record<ButtonVariant, string> = {
    primary:
      "bg-obsidian text-ivory hover:bg-obsidian/90 active:scale-[0.98]",
    outlined:
      "bg-white text-obsidian border-[0.5px] border-parchment hover:bg-parchment/40 active:scale-[0.98]",
    ghost:
      "text-emerald bg-transparent hover:text-emerald-dark active:scale-[0.98]",
    danger:
      "bg-ruby text-white hover:bg-ruby/90 active:scale-[0.98]",
    dangerOutline:
      "bg-white text-ruby border border-ruby hover:bg-ruby-light active:scale-[0.98]",
    teal:
      "bg-teal text-white hover:bg-teal/90 active:scale-[0.98]",
  };

  const sizes: Record<ButtonSize, string> = {
    sm: "h-8 px-3 text-[12px]",
    md: "h-10 px-5 text-[13px]",
    lg: "h-12 px-6 text-[13px]",
  };

  return (
    <button
      className={cn(
        base,
        variants[variant],
        sizes[size],
        fullWidth && "w-full",
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <svg
          className="animate-spin h-4 w-4 flex-shrink-0"
          viewBox="0 0 24 24"
          fill="none"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      ) : (
        icon && <span className="flex-shrink-0">{icon}</span>
      )}
      {children}
      {!loading && iconRight && (
        <span className="flex-shrink-0">{iconRight}</span>
      )}
    </button>
  );
};
