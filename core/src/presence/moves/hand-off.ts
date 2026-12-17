import { spring } from "../../motion/spring.ts";
import { play, still } from "../play.ts";

/** Options for {@link handOff}. */
export interface HandOffOptions {
  /** Insert before this child of the destination. Defaults to the end. */
  before?: Node | null;
}

/**
 * Move an element into a new parent and let it travel there from where it was, so a thing
 * changing hands (a suggestion becoming a plan item) is seen to be the same thing.
 *
 * Two measurements, one before the move and one after; only transform animates. The DOM
 * move happens at once, so focus, text and state inside the element are never lost. With
 * reduced motion it is simply moved.
 */
export function handOff(item: HTMLElement, destination: Element, options: HandOffOptions = {}): Promise<void> {
  const from = item.getBoundingClientRect();
  destination.insertBefore(item, options.before ?? null);
  if (still(item)) return Promise.resolve();
  const to = item.getBoundingClientRect();
  if (!to.width || !to.height) return Promise.resolve();
  const start = `translate(${(from.left - to.left).toFixed(1)}px, ${(from.top - to.top).toFixed(1)}px) scale(${(from.width / to.width).toFixed(3)}, ${(from.height / to.height).toFixed(3)})`;
  return play(item, [{ transform: start, transformOrigin: "0 0" }, { transform: "none", transformOrigin: "0 0" }], spring({ duration: 0.6, bounce: 0.2 }));
}
