import React from "react";
import { Skeleton, CommunityPostSkeleton } from "@/components/ui/Skeleton";

export default function CommunityLoading() {
  return (
    <div>
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-[180px]" />
          <Skeleton className="h-3.5 w-[260px]" />
        </div>
        <Skeleton className="h-12 w-full sm:w-[180px]" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {Array.from({ length: 6 }).map((_, index) => (
          <CommunityPostSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}
