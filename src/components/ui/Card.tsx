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
    sm: "p-3",
    md: "p-5",
    lg: "p-6",
  };

  return (
    <div
      className={cn(
        "bg-white border border-[#E5E7EB] rounded-xl shadow-sm",
        paddings[padding],
        (onClick || hover) &&
          "cursor-pointer hover:shadow-md transition-shadow duration-200",
        className
      )}
      onClick={onClick}
    >
      {children}
    </div>
  );
};
