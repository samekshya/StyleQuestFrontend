import React from "react";
import { AlertCircle } from "lucide-react";

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export const ErrorState = ({ message, onRetry }: ErrorStateProps) => {
  return (
    <div className="flex flex-col items-center text-center py-20">
      <AlertCircle className="h-10 w-10 text-ruby mb-4" strokeWidth={1.5} />
      <p className="font-serif italic text-[20px] text-obsidian mb-2">
        Something went wrong
      </p>
      <p className="text-[13px] font-sans font-light text-stone mb-5 max-w-[360px]">
        {message}
      </p>
      <button
        onClick={onRetry}
        className="h-9 px-5 rounded-lg text-[12px] font-sans font-medium text-emerald hover:bg-emerald-light transition-colors"
        style={{ border: "1px solid #0F7B6F" }}
      >
        Retry
      </button>
    </div>
  );
};
