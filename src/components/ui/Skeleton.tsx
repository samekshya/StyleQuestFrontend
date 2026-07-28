import React from "react";
import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
  circle?: boolean;
  style?: React.CSSProperties;
}

export const Skeleton = ({ className, circle, style }: SkeletonProps) => {
  return (
    <div
      className={cn(
        "animate-skeleton bg-ivory",
        circle ? "rounded-full" : "rounded-lg",
        className
      )}
      style={style}
    />
  );
};

export const TextSkeleton = ({ width }: { width: string | number }) => {
  return (
    <div
      className="animate-skeleton bg-ivory h-3 rounded"
      style={{ width, borderRadius: "4px" }}
    />
  );
};

export const OutfitCardSkeleton = () => {
  return (
    <div
      className="bg-white rounded-xl p-5"
      style={{ border: "0.5px solid #E5E3DC" }}
    >
      <Skeleton className="h-[200px] w-full rounded-lg mb-4" />
      <Skeleton className="h-5 w-3/4 mb-3" />
      <div className="flex gap-2 mb-2">
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-5 w-14 rounded-full" />
      </div>
      <Skeleton className="h-5 w-1/2 mb-4" />
      <Skeleton className="h-4 w-24" />
    </div>
  );
};

export const WardrobeItemSkeleton = () => {
  return (
    <div
      className="bg-white rounded-xl overflow-hidden"
      style={{ border: "0.5px solid #E5E3DC" }}
    >
      <Skeleton className="h-[160px] w-full rounded-none" />
      <div className="p-3 space-y-1.5">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3.5 w-1/2" />
      </div>
    </div>
  );
};

export const CommunityPostSkeleton = () => {
  return (
    <div
      className="bg-white rounded-xl overflow-hidden"
      style={{ border: "0.5px solid #E5E3DC" }}
    >
      <Skeleton className="w-full rounded-none" style={{ aspectRatio: "4 / 5" }} />
      <div className="p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-8 w-8" circle />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
        <Skeleton className="h-3.5 w-3/4" />
        <div className="flex gap-1.5">
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
      </div>
    </div>
  );
};

export const StatCardSkeleton = () => {
  return (
    <div
      className="bg-white rounded-xl p-6"
      style={{ border: "0.5px solid #E5E3DC" }}
    >
      <Skeleton className="h-14 w-1/3 mb-2" />
      <Skeleton className="h-3.5 w-2/3" />
    </div>
  );
};
