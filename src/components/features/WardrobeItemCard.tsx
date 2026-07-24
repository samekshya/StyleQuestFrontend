"use client";

import React, { useState } from "react";
import { X, Shirt } from "lucide-react";
import { Tag } from "@/components/ui/Tag";
import { DeleteConfirmModal } from "@/components/ui/Modal";
import { sanitize } from "@/lib/sanitize";
import type { WardrobeItem } from "@/types";

interface WardrobeItemCardProps {
  item: WardrobeItem;
  onDelete: (id: string) => void;
}

export const WardrobeItemCard = ({
  item,
  onDelete,
}: WardrobeItemCardProps) => {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
      <div
        className="bg-white rounded-xl overflow-hidden group relative"
        style={{ border: "0.5px solid #E5E3DC" }}
      >
        <div className="relative h-[160px] bg-ivory flex items-center justify-center">
          {item.imageUrl ? (
            <img
              src={item.imageUrl}
              alt={item.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center gap-2">
              <Shirt className="h-8 w-8 text-parchment" />
              {item.colour && (
                <div
                  className="w-5 h-5 rounded-full border-[0.5px] border-parchment"
                  style={{ backgroundColor: item.colour }}
                />
              )}
            </div>
          )}
          <button
            onClick={() => setConfirmOpen(true)}
            className="absolute top-2 left-2 w-6 h-6 rounded-full bg-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-ruby-light"
            style={{ border: "0.5px solid #E5E3DC" }}
          >
            <X className="h-3 w-3 text-ruby" />
          </button>
        </div>

        <div className="p-3">
          {/* SECURITY: XSS sanitization - item fields are user input */}
          <p className="text-[13px] font-sans font-light text-obsidian truncate mb-0.5">
            {sanitize(item.name)}
          </p>
          <p className="text-[11px] font-sans text-stone mb-2">
            {sanitize(item.category)}
          </p>
          {item.occasion && (
            <Tag variant="occasion">{sanitize(item.occasion)}</Tag>
          )}
        </div>
      </div>

      <DeleteConfirmModal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => onDelete(item.id)}
        itemName={item.name}
      />
    </>
  );
};
