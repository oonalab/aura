import { spring } from "../../motion/spring.ts";
import { play, still } from "../play.ts";
import type { Point } from "../traveller.ts";

/** Options for {@link spawn}. */
export interface SpawnOptions<T extends HTMLElement> {
  /** Milliseconds between one item and the next. Defaults to `90`. */
  stagger?: number;
  /** Give an item its content. Called once per item, in order, after its outline has landed. */
  fill?(item: T, index: number): void;
  /** Abort to stop filling. Items already filled stay; the rest remain outlines. */
  signal?: AbortSignal;
}

const pause = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Places, then substance: a list arrives as empty places flying out of the agent, then fills
 * one item at a time, so a person can see what is coming and stop it before it lands.
 *
 * The items are already in the page, empty, at their final size, so nothing shifts. Each
 * gets `data-aura-ghost` while it is empty and `data-aura-filled` once `fill` has run; style
 * the empty state with the pending fill (`aura-pending`), never with pretend content.
 * `origin` is a viewport point, usually the agent's centre.
 * Only transform and opacity animate. With reduced motion every item is filled at once.
 */
export async function spawn<T extends HTMLElement>(items: T[], origin: Point, options: SpawnOptions<T> = {}): Promise<void> {
  const stagger = options.stagger ?? 90;
  const fill = (item: T, index: number): void => {
    options.fill?.(item, index);
    delete item.dataset.auraGhost;
    item.dataset.auraFilled = "";
  };
  if (items.length === 0) return;
  if (still(items[0])) return items.forEach(fill);
  const move = spring({ duration: 0.5, bounce: 0.2 });
  items.forEach((item, index) => {
    item.dataset.auraGhost = "";
    const box = item.getBoundingClientRect();
    const dx = origin.x - (box.left + box.width / 2);
    const dy = origin.y - (box.top + box.height / 2);
    void play(item, [{ opacity: 0, transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(.3)` }, { opacity: 1, transform: "none" }], move, {
      delay: index * stagger,
      fill: "backwards",
    });
  });
  await pause(move.duration * 0.6 + items.length * stagger);
  for (let index = 0; index < items.length; index++) {
    if (options.signal?.aborted) return;
    fill(items[index], index);
    await pause(stagger * 1.6);
  }
}
