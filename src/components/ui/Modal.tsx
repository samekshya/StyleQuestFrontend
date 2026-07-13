"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./Button";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg";
  footer?: React.ReactNode;
}

export const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  size = "md",
  footer,
}: ModalProps) => {
  useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizes = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-obsidian/30 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        className={cn(
          "relative bg-white rounded-xl w-full shadow-lg",
          sizes[size]
        )}
        style={{ border: "0.5px solid #E5E3DC" }}
      >
        {title && (
          <div
            className="flex items-center justify-between px-6 py-4"
            style={{ borderBottom: "0.5px solid #E5E3DC" }}
          >
            <h3 className="text-[14px] font-sans font-medium text-obsidian">
              {title}
            </h3>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-ivory transition-colors"
            >
              <X className="h-4 w-4 text-stone" />
            </button>
          </div>
        )}
        <div className="p-6">{children}</div>
        {footer && (
          <div
            className="px-6 py-4 flex justify-end gap-2"
            style={{ borderTop: "0.5px solid #E5E3DC" }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
  itemName?: string;
  confirmLabel?: string;
  loading?: boolean;
}

export const DeleteConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Delete this item?",
  description,
  itemName,
  confirmLabel = "Delete",
  loading,
}: DeleteConfirmModalProps) => {
  useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const message =
    description ||
    `This will permanently remove ${
      itemName ? `the ${itemName}` : "this item"
    } from your account. This cannot be undone.`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0"
        style={{ backgroundColor: "rgba(13,13,11,0.6)" }}
        onClick={onClose}
      />
      <div
        className="relative bg-white rounded-xl w-full max-w-[400px] p-6"
        style={{ border: "0.5px solid #E5E3DC" }}
      >
        <h3 className="font-serif italic text-[22px] text-obsidian mb-2">
          {title}
        </h3>
        <p className="text-[13px] font-sans font-light text-stone leading-relaxed mb-6">
          {message}
        </p>
        <div className="flex gap-3">
          <Button variant="outlined" onClick={onClose} fullWidth size="lg">
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            loading={loading}
            fullWidth
            size="lg"
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
};
