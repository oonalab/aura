import { still } from "../play.ts";
import type { Point } from "../traveller.ts";

/** Options for {@link retreat}. */
export interface RetreatOptions {
  /** Radius the surface shrinks to, in pixels. Defaults to `4`. */
  to?: number;
  /** Length of the move in milliseconds. Defaults to `360`. */
  duration?: number;
  /** Set `hidden` on the element when it has gone. Defaults to `true`. */
  hide?: boolean;
}

/**
 * Take a surface back into the agent: the reverse of `grow`. It closes as a circle onto a
 * point and fades, so what the agent made visibly returns to it.
 *
 * `origin` is in the element's own box (see `pointIn`). Faster than `grow` and with no
 * bounce: leaving should not ask for attention. The element is `hidden` afterwards unless
 * `hide` is `false`. With reduced motion it hides at once.
 */
export async function retreat(element: HTMLElement, origin: Point, options: RetreatOptions = {}): Promise<void> {
  if (!still(element)) {
    const reach = Math.hypot(Math.max(origin.x, element.offsetWidth - origin.x), Math.max(origin.y, element.offsetHeight - origin.y));
    const at = `${origin.x.toFixed(1)}px ${origin.y.toFixed(1)}px`;
    await element
      .animate(
        [
          { clipPath: `circle(${reach.toFixed(1)}px at ${at})`, opacity: 1 },
          { clipPath: `circle(${options.to ?? 4}px at ${at})`, opacity: 0 },
        ],
        { duration: options.duration ?? 360, easing: "cubic-bezier(.6,0,.9,.35)", fill: "forwards" },
      )
      .finished.then(
        (animation) => {
          if (options.hide !== false) element.hidden = true;
          animation.cancel();
        },
        () => undefined,
      );
    return;
  }
  if (options.hide !== false) element.hidden = true;
}
