import type { Point } from "../presence/traveller.ts";

/** Options for {@link notice}. */
export interface NoticeOptions {
  /** How close the agent must be, in pixels, before an item starts to react. Defaults to `64`. */
  reach?: number;
}

/** What {@link notice} returns. */
export interface Notice {
  /** Tell the items where the agent is, as a viewport point. Call it every frame the agent moves. */
  at(point: Point): void;
  /** The agent has gone: every item returns to rest. */
  clear(): void;
  /** Measure the items again, after a scroll, a resize or a reorder. */
  measure(): void;
}

/**
 * Components notice the agent: as it passes, each item near it gets one number,
 * `--aura-near`, from 0 (far) to 1 (touching), and decides in CSS what to do with it: lean
 * away, shrink, lift.
 *
 * The items are measured once, when created; `at` is plain arithmetic on those boxes, so it
 * is safe to call every frame from a traveller's `onFrame`. It never reads layout.
 *
 * @example
 * ```ts
 * const near = notice(rows);
 * const agent = createTraveller(el, { onFrame: (x, y) => near.at({ x: frame.left + x, y: frame.top + y }) });
 * ```
 */
export function notice(items: HTMLElement[], options: NoticeOptions = {}): Notice {
  const reach = options.reach ?? 64;
  let boxes: DOMRect[] = [];
  const measure = (): void => {
    boxes = items.map((item) => item.getBoundingClientRect());
  };
  const set = (item: HTMLElement, near: number): void => item.style.setProperty("--aura-near", near.toFixed(3));
  measure();
  return {
    at({ x, y }) {
      items.forEach((item, i) => {
        const box = boxes[i];
        // Distance from the point to the nearest edge of the box; 0 inside it.
        const dx = Math.max(box.left - x, 0, x - box.right);
        const dy = Math.max(box.top - y, 0, y - box.bottom);
        set(item, Math.max(0, 1 - Math.hypot(dx, dy) / reach));
      });
    },
    clear: () => items.forEach((item) => set(item, 0)),
    measure,
  };
}
