import type { Action } from "./action.ts";
import { resting } from "./actions/resting.ts";
import type { Body } from "./body.ts";
import { sphere } from "./body/sphere.ts";
import { computeFrame, createState } from "./frame.ts";

/** Options for {@link still}. */
export interface StillOptions {
  /** Size in CSS pixels. Defaults to `20`. */
  size?: number;
  /** How the agent is drawn. Defaults to the dotted sphere. */
  body?: Body;
  /** How many lines the body is made of. Defaults to all the size allows. */
  lines?: number;
  /** The moment to draw, in seconds. The same time always gives the same markup. Defaults to `2`. */
  time?: number;
  /** Softness of the body from 0 to 1. Defaults to `0.4`. */
  fluid?: number;
}

/**
 * Draw one frame of an action as an SVG string, in `currentColor`.
 *
 * Pure and DOM-free, so it runs in a server component, at build time or in a worker. Use it
 * as the first paint of an agent: the markup is in the HTML, sized, before any script loads.
 *
 * @example
 * ```tsx
 * <span dangerouslySetInnerHTML={{ __html: still(resting, { size: 20 }) }} />
 * ```
 */
export function still(action: Action = resting, options: StillOptions = {}): string {
  const size = options.size ?? 20;
  const state = createState(size, options.body ?? sphere, action, options.lines, options.fluid);
  state.level = 0.5;
  computeFrame(state, options.time ?? 2, Infinity);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" fill="currentColor" aria-hidden="true">${state.body.svg(state, size)}</svg>`;
}
