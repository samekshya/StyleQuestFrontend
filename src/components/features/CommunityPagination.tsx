"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { CommunityPagination as CommunityPaginationData } from "@/types";

interface CommunityPaginationProps {
  pagination: CommunityPaginationData;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

/**
 * Page controls driven entirely by the backend's pagination block - the totals
 * shown are the server's, never a client-side estimate.
 */
export const CommunityPagination = ({
  pagination,
  onPageChange,
  disabled = false,
}: CommunityPaginationProps) => {
  const { page, totalPages, total, hasNextPage } = pagination;

  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Community feed pages"
      className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4"
    >
      <p
        className="text-[12px] font-sans font-light text-stone"
        aria-live="polite"
      >
        Page {page} of {totalPages}
        <span className="hidden sm:inline">
          {" "}
          &middot; {total} {total === 1 ? "post" : "posts"}
        </span>
      </p>

      <div className="flex items-center gap-2">
        <Button
          variant="outlined"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={disabled || page <= 1}
          icon={<ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          Previous
        </Button>
        <Button
          variant="outlined"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={disabled || !hasNextPage}
          iconRight={<ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          Next
        </Button>
      </div>
    </nav>
  );
};
