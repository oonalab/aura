import { spring } from "../motion/spring.ts";
import { play, still } from "./play.ts";
import type { Point } from "./traveller.ts";

/** Options for {@link grow}. */
export interface GrowOptions {
  /** Radius the reveal starts from, in pixels: usually half the agent's size. Defaults to `20`. */
  from?: number;
  /** Perceived duration of the spring, in seconds. Defaults to `0.55`. */
  duration?: number;
}

/**
 * Where a viewport point falls inside an element's box, for use as a `grow` origin.
 */
export function pointIn(element: Element, client: Point): Point {
  const box = element.getBoundingClientRect();
  return { x: client.x - box.left, y: client.y - box.top };
}

/**
 * Reveal an element as a circle growing out of a point, so a surface visibly comes from
 * where the agent is rather than appearing beside it.
 *
 * `origin` is in the element's own box (see {@link pointIn}) and may lie outside it. The
 * element is measured once; only `clip-path` and `opacity` animate, and nothing is left on
 * the element afterwards. Resolves when the reveal ends. With reduced motion, or without
 * the Web Animations API, it resolves at once and the element simply shows. Where `linear()`
 * easings are not supported it runs on the spring's `cubic-bezier()` fallback.
 */
export function grow(element: HTMLElement, origin: Point, options: GrowOptions = {}): Promise<void> {
  if (still(element)) return Promise.resolve();
  const width = element.offsetWidth;
  const height = element.offsetHeight;
  // Far enough to cover the corner furthest from the origin.
  const reach = Math.hypot(Math.max(origin.x, width - origin.x), Math.max(origin.y, height - origin.y));
  const at = `${origin.x.toFixed(1)}px ${origin.y.toFixed(1)}px`;
  return play(
    element,
    [
      { clipPath: `circle(${options.from ?? 20}px at ${at})`, opacity: 0.4 },
      { clipPath: `circle(${reach.toFixed(1)}px at ${at})`, opacity: 1 },
    ],
    spring({ duration: options.duration ?? 0.55, bounce: 0.15 }),
  );
}
