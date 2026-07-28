"use client";

import { useCallback, useEffect, useRef } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface DialogA11yOptions {
  isOpen: boolean;
  /** Called on Escape and on backdrop click. Ignore it to keep the dialog open. */
  onRequestClose: () => void;
  /** Blocks Escape and the backdrop while a request is in flight. */
  lockClose?: boolean;
}

/**
 * The keyboard and focus behaviour every modal dialog in the Community feature
 * needs, in one place: focus moves into the dialog when it opens, Tab cycles
 * inside it, Escape asks to close, background scrolling is frozen, and focus
 * returns to whatever opened the dialog when it goes away.
 *
 * Spread `dialogProps` on the dialog element and put `onKeyDown` on the element
 * that wraps the backdrop and the dialog.
 */
export const useDialogA11y = ({
  isOpen,
  onRequestClose,
  lockClose = false,
}: DialogA11yOptions) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    restoreFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const frame = window.requestAnimationFrame(() => {
      dialogRef.current?.focus();
    });

    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      // The opener may have unmounted with the dialog; focus() on a detached
      // node is harmless, so no further guard is needed.
      restoreFocusRef.current?.focus();
    };
  }, [isOpen]);

  const requestClose = useCallback(() => {
    if (lockClose) return;
    onRequestClose();
  }, [lockClose, onRequestClose]);

  const onKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (event.key === "Escape") {
        // Stopped here so a nested dialog does not also close its parent.
        event.stopPropagation();
        requestClose();
        return;
      }
      if (event.key !== "Tab") return;

      const root = dialogRef.current;
      if (!root) return;
      const focusable = Array.from(
        root.querySelectorAll<HTMLElement>(FOCUSABLE)
      ).filter((element) => element.offsetParent !== null || element === root);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && (active === first || active === root)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    },
    [requestClose]
  );

  return { dialogRef, requestClose, onKeyDown };
};
