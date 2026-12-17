import type { Spring } from "../motion/spring.ts";

/** True when the person asked for less motion. Safe to call without a DOM. */
export const calm = (): boolean =>
  typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** True when a move should skip its animation: reduced motion, or no Web Animations API. */
export const still = (element: Element): boolean => calm() || typeof element.animate !== "function";

/**
 * Run a Web Animation on a spring. An engine without `linear()` easings rejects the easing
 * outright, so it runs on the spring's curve instead. Resolves when the animation ends or
 * is cancelled.
 */
export function play(element: Element, frames: Keyframe[], spring: Spring, timing: KeyframeAnimationOptions = {}): Promise<void> {
  const run = (easing: string): Animation => element.animate(frames, { duration: spring.duration, ...timing, easing });
  let animation: Animation;
  try {
    animation = run(spring.easing);
  } catch {
    animation = run(spring.fallback);
  }
  return animation.finished.then(settle, settle);
}

const settle = (): void => {};
