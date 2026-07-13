import React from "react";
import { cn } from "@/lib/utils";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: "none" | "sm" | "md" | "lg";
  onClick?: () => void;
  hover?: boolean;
}

export const Card = ({
  children,
  className,
  padding = "md",
  onClick,
  hover,
}: CardProps) => {
  const paddings = {
    none: "",
    sm: "p-4",
    md: "p-6",
    lg: "p-8",
  };

  return (
    <div
      className={cn(
        "bg-white rounded-xl",
        paddings[padding],
        (onClick || hover) &&
          "cursor-pointer hover:shadow-sm transition-all duration-150",
        className
      )}
      style={{ border: "0.5px solid #E5E3DC" }}
      onClick={onClick}
    >
      {children}
    </div>
  );
};
