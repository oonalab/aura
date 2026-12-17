import { spring } from "../motion/spring.ts";
import { play, still } from "../presence/play.ts";

/** Options for {@link arrange}. */
export interface ArrangeOptions {
  /** Milliseconds between one item starting to move and the next. Defaults to `110`. */
  stagger?: number;
  /** How long an item stays marked `data-aura-moving`, in milliseconds. Defaults to `800`. */
  lit?: number;
  /** Called as each item starts to move, so the agent can go and stand beside it. */
  onMove?(item: HTMLElement, index: number): void;
}

/**
 * When the agent changes the interface, you watch it happen: put a parent's children in a
 * new order and let each travel to its place, one after another, marked while it moves.
 *
 * `order` is the children in their new order (leave one out and it stays where the browser
 * puts it, after the others). The DOM is reordered at once, so focus and state survive;
 * each item is measured once before and once after, and only `translate` animates. Items
 * that did not move are left alone. With reduced motion the order simply changes.
 *
 * Resolves when the last item has landed.
 */
export async function arrange(parent: HTMLElement, order: HTMLElement[], options: ArrangeOptions = {}): Promise<void> {
  const stagger = options.stagger ?? 110;
  const before = new Map(order.map((item) => [item, item.getBoundingClientRect()]));
  for (const item of order) parent.appendChild(item);
  if (order.length === 0 || still(order[0])) return;
  const move = spring({ duration: 0.5, bounce: 0.2 });
  let turn = 0;
  await Promise.all(
    order.map((item, index) => {
      const from = before.get(item) as DOMRect;
      const to = item.getBoundingClientRect();
      const dx = from.left - to.left;
      const dy = from.top - to.top;
      if (!dx && !dy) return undefined;
      const delay = turn++ * stagger;
      setTimeout(() => {
        item.dataset.auraMoving = "";
        options.onMove?.(item, index);
        setTimeout(() => delete item.dataset.auraMoving, options.lit ?? 800);
      }, delay);
      return play(item, [{ translate: `${dx.toFixed(1)}px ${dy.toFixed(1)}px` }, { translate: "0 0" }], move, { delay, fill: "backwards" });
    }),
  );
}
