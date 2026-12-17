"use client";

import { useEffect, useState } from "react";

/** How long `aura-enter` takes to leave once `data-out` is set. */
export const AURA_LEAVE_MS = 180;

export interface AuraLeave<T> {
  /** The value to render: the live one, or the last one while it leaves. */
  shown: T | null;
  /** The value is gone and its element is on the way out: set `data-out` on it. */
  leaving: boolean;
}

/**
 * Leave, for React: keeps the last value mounted for 180 ms after it goes, so its element
 * can carry `data-out` and `aura-enter` can take it out before it is removed.
 *
 * Pass data (the selected item), not an element: the value is compared by identity. A new
 * value that arrives mid-leave takes over at once. Under reduced motion nothing is kept.
 */
export function useAuraLeave<T>(value: T | null | undefined, ms: number = AURA_LEAVE_MS): AuraLeave<T> {
  const live = value ?? null;
  const [kept, setKept] = useState<T | null>(live);
  if (live !== null && kept !== live) setKept(live);

  useEffect(() => {
    if (live !== null || kept === null) return;
    const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => setKept(null), reduced ? 0 : ms);
    return () => clearTimeout(timer);
  }, [live, kept, ms]);

  return { shown: live ?? kept, leaving: live === null && kept !== null };
}
