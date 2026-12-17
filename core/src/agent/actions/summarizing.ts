import type { Action } from "../action.ts";
import { mix, rotate, smooth, TAU } from "../math.ts";

/** Many lines fold together into one short line, then open again. */
export const summarizing: Action = {
  name: "summarizing",
  place(_, t, env, out) {
    const u = env.along;
    const k = smooth(0.5 + 0.5 * Math.sin(t * 1.3));
    const v = (env.line + 0.5) / env.lines;
    rotate((u * 2 - 1) * mix(0.9, 0.42, k), mix(0.75 - v * 1.5, 0, k), 0.35 * Math.sin(u * TAU + t + env.line) * (1 - k), 0.3 * Math.sin(t * 0.5), 0.3, out);
    out[4] = k > 0.85 || env.line === 0 ? 1 : 0;
  },
};
