import { spring } from "../../motion/spring.ts";
import { play, still } from "../play.ts";

/** A side of a box. */
export type Side = "top" | "right" | "bottom" | "left";

/** Where and how deep an edge bends. */
export interface BiteOptions {
  /** The side that bends. Defaults to `"right"`. */
  side?: Side;
  /** Where along that side, from `0` (its start, clockwise) to `1`. Defaults to `0.5`. */
  at?: number;
  /** How far the edge bends inward, in pixels. `0` is a flat edge. */
  depth?: number;
  /** Half the width of the bend along the side. Defaults to `depth * 1.9`. */
  spread?: number;
}

/** Options for {@link dock}. */
export interface DockOptions extends Omit<BiteOptions, "depth" | "spread"> {
  /** The agent's size in pixels: the bend is half of it plus `gap`. Defaults to `40`. */
  size?: number;
  /** Space between the agent and the bent edge, in pixels. Defaults to `6`. */
  gap?: number;
}

const ORDER: Side[] = ["top", "right", "bottom", "left"];
const f = (n: number): string => n.toFixed(1);

/**
 * The outline of an element with one edge bent inward, as a `clip-path` value.
 *
 * Every side carries the same commands whatever the options, so two results for the same
 * element always interpolate: a flat edge into a bend, or a bend sliding along a side. The
 * element is measured once (its size and corner radius).
 */
export function bite(element: HTMLElement, options: BiteOptions = {}): string {
  const { side = "right", at = 0.5, depth = 0 } = options;
  const w = element.offsetWidth;
  const h = element.offsetHeight;
  const r = Math.min(parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0, w / 2, h / 2);
  // A point `u` along a side and `v` inward from it, in the element's box.
  const point = (s: Side, u: number, v: number): string => {
    const [x, y] = s === "top" ? [u, v] : s === "right" ? [w - v, u] : s === "bottom" ? [w - u, h - v] : [v, h - u];
    return `${f(x)} ${f(y)}`;
  };
  let path = `M ${f(r)} 0`;
  ORDER.forEach((s, i) => {
    const length = s === "top" || s === "bottom" ? w : h;
    let centre = length / 2;
    let half = 0;
    let deep = 0;
    if (s === side) {
      half = Math.max(0, Math.min(options.spread ?? depth * 1.9, (length - 2 * r) / 2));
      centre = Math.min(Math.max((s === "top" || s === "right" ? at : 1 - at) * length, r + half), length - r - half);
      deep = depth;
    }
    path += ` L ${point(s, centre - half, 0)} C ${point(s, centre - half / 2, 0)} ${point(s, centre - half / 2, deep)} ${point(s, centre, deep)}`;
    path += ` C ${point(s, centre + half / 2, deep)} ${point(s, centre + half / 2, 0)} ${point(s, centre + half, 0)}`;
    path += ` L ${point(s, length - r, 0)} A ${f(r)} ${f(r)} 0 0 1 ${point(ORDER[(i + 1) % 4], r, 0)}`;
  });
  return `path("${path} Z")`;
}

/**
 * Content makes room: bend an element's edge inward so the agent can rest against it
 * without covering what is inside.
 *
 * The bend is a `clip-path` on the element, animated on a spring; nothing in the layout
 * moves. Send the agent to the same point with a traveller at the same time. Returns a
 * function that springs the edge flat again and removes the clip, resolving when done.
 *
 * The element is measured when `dock` is called: if it resizes while docked, undock and
 * dock again.
 */
export function dock(element: HTMLElement, options: DockOptions = {}): () => Promise<void> {
  const { size = 40, gap = 6, ...where } = options;
  const flat = bite(element, { ...where, depth: 0, spread: (size / 2 + gap) * 1.9 });
  const bent = bite(element, { ...where, depth: size / 2 + gap });
  element.style.clipPath = bent;
  if (!still(element)) void play(element, [{ clipPath: flat }, { clipPath: bent }], spring({ duration: 0.6, bounce: 0.22 }));
  let docked = true;
  return async () => {
    if (!docked) return;
    docked = false;
    if (!still(element)) {
      element.style.clipPath = flat;
      await play(element, [{ clipPath: bent }, { clipPath: flat }], spring({ duration: 0.45, bounce: 0.1 }));
    }
    element.style.clipPath = "";
  };
}
