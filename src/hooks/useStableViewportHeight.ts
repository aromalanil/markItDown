import { useEffect, useRef, useState } from "react";

const KEYBOARD_BLUR_GRACE_MS = 600;

export function isEditableElement(element: Element | null): boolean {
  if (!(element instanceof HTMLElement)) {
    return false;
  }
  const tagName = element.tagName;
  return (
    tagName === "INPUT" ||
    tagName === "TEXTAREA" ||
    element.isContentEditable
  );
}

/**
 * Tracks the pre-keyboard layout viewport height while enabled so mobile drawers
 * can keep footer controls anchored below the on-screen keyboard.
 */
export function useStableViewportHeight(enabled: boolean): number | null {
  const [stableHeight, setStableHeight] = useState<number>(() =>
    typeof window !== "undefined" ? window.innerHeight : 0
  );
  const stableHeightRef = useRef<number>(stableHeight);
  const lastWidthRef = useRef<number>(
    typeof window !== "undefined" ? window.innerWidth : 0
  );
  const lastEditableTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") {
      return;
    }

    const syncViewportHeight = () => {
      const nextWidth = window.innerWidth;
      const nextHeight = window.innerHeight;

      if (Math.abs(nextWidth - lastWidthRef.current) > 1) {
        lastWidthRef.current = nextWidth;
        stableHeightRef.current = nextHeight;
        setStableHeight(nextHeight);
        return;
      }

      const editableActive =
        isEditableElement(document.activeElement) ||
        Date.now() - lastEditableTimeRef.current < KEYBOARD_BLUR_GRACE_MS;

      if (nextHeight >= stableHeightRef.current || !editableActive) {
        stableHeightRef.current = nextHeight;
        setStableHeight(nextHeight);
      }
    };

    const handleFocusChange = (event: FocusEvent) => {
      if (isEditableElement(event.target as Element | null)) {
        lastEditableTimeRef.current = Date.now();
      }
    };

    const frameId = window.requestAnimationFrame(syncViewportHeight);
    window.addEventListener("resize", syncViewportHeight);
    const visualViewport = window.visualViewport;
    visualViewport?.addEventListener("resize", syncViewportHeight);
    document.addEventListener("focusin", handleFocusChange, true);
    document.addEventListener("focusout", handleFocusChange, true);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", syncViewportHeight);
      visualViewport?.removeEventListener("resize", syncViewportHeight);
      document.removeEventListener("focusin", handleFocusChange, true);
      document.removeEventListener("focusout", handleFocusChange, true);
    };
  }, [enabled]);

  return enabled ? stableHeight : null;
}
