"use client";

import { morph, type Morph } from "@oona/aura/glass";
import { useEffect, useRef, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";

export interface AuraMorphProps extends Omit<ComponentProps<"div">, "children"> {
  /** The detail face shows. Closed, the rest face shows. */
  open: boolean;
  /** Escape asks to close. Opening is yours: put the opener in `rest`. */
  onOpenChange?: (open: boolean) => void;
  /** `end` keeps both faces on the bottom edge, for a surface placed at the bottom that grows upward. */
  anchor?: "start" | "end";
  /** The small face: the pill. */
  rest: ReactNode;
  /** The face it grows into. Keep it to a short list; a long menu or a form belongs in a popover. */
  detail: ReactNode;
  restClassName?: string;
  detailClassName?: string;
}

/**
 * One surface that grows into what it opens, instead of a second surface appearing beside
 * it. Give it the glass, the radius and the position; it sizes itself to the face that
 * shows, follows that face when its content changes size, makes the hidden face inert and
 * closes on Escape.
 *
 * Focus follows only when it was already inside the surface: to the element marked
 * `data-morph-focus` in the face that arrives (the close button in `detail`, the opener in
 * `rest`). `aria-expanded` on the opener is yours.
 */
export function AuraMorph({ open, onOpenChange, anchor = "start", rest, detail, restClassName, detailClassName, className, onKeyDown, ...props }: AuraMorphProps) {
  const ref = useRef<HTMLDivElement>(null);
  const surface = useRef<Morph | null>(null);
  const settled = useRef(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const made = (surface.current = morph(element));
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => made.refresh());
    for (const face of Array.from(element.children)) observer.observe(face);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = ref.current;
    const hadFocus = !!element && element.contains(document.activeElement);
    surface.current?.to(open ? "b" : "a");
    if (!settled.current) {
      settled.current = true;
      return;
    }
    if (!hadFocus) return;
    element?.querySelector<HTMLElement>(`[data-morph="${open ? "b" : "a"}"] [data-morph-focus]`)?.focus({ preventScroll: true });
  }, [open]);

  const closeOnEscape = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.key !== "Escape" || !open) return;
    event.stopPropagation();
    onOpenChange?.(false);
  };

  return (
    <div
      ref={ref}
      data-state={open ? "b" : "a"}
      data-anchor={anchor === "end" ? "end" : undefined}
      className={["aura-morph", className].filter(Boolean).join(" ")}
      onKeyDown={closeOnEscape}
      {...props}
    >
      <div data-morph="a" className={restClassName}>
        {rest}
      </div>
      <div data-morph="b" className={detailClassName}>
        {detail}
      </div>
    </div>
  );
}
