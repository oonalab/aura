/**
 * Reflow: when a list changes, its neighbours slide to their new places and new items
 * arrive, instead of everything jumping.
 *
 * @module
 */
import { spring, type SpringOptions } from "../motion/spring.ts";
import { play, still } from "../presence/play.ts";

/** Options for {@link reflow}. */
export interface ReflowOptions {
  /** The spring every item moves on. Defaults to the `flow` spring: `{ duration: 0.5, bounce: 0.3 }`. */
  spring?: SpringOptions;
}

/**
 * Change a container's children and let the result settle like liquid.
 *
 * `mutate` does the change: insert, remove, reorder, anything. Children that were there
 * before slide from their old place to the new one; children that are new rise in from a
 * blur. Each child is measured once before and once after; only transform, opacity and
 * filter animate. With reduced motion the change is simply made.
 *
 * Use it for a change a person made (adding a row, removing a chip). For a change the agent
 * made, `arrange` from `@oona/aura/cocreate` moves one item at a time so it can be followed.
 *
 * @example
 * ```ts
 * reflow(list, () => list.insertBefore(row, list.children[1]));
 * ```
 */
export function reflow(container: Element, mutate: () => void, options: ReflowOptions = {}): void {
  const before = new Map<Element, DOMRect>();
  for (const child of Array.from(container.children)) before.set(child, child.getBoundingClientRect());
  mutate();
  const children = Array.from(container.children);
  if (children.length === 0 || still(children[0])) return;
  const move = spring(options.spring ?? { duration: 0.5, bounce: 0.3 });
  for (const child of children) {
    const was = before.get(child);
    if (!was) {
      void play(child, [{ opacity: 0, transform: "translateY(14px) scale(.94)", filter: "blur(6px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }], move, { fill: "backwards" });
      continue;
    }
    const now = child.getBoundingClientRect();
    const dx = was.left - now.left;
    const dy = was.top - now.top;
    if (dx || dy) void play(child, [{ transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)` }, { transform: "none" }], move);
  }
}
