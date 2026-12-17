import type { Action } from "../action.ts";
import { rotate, TAU } from "../math.ts";

/** The lines gather into one loose ring that breathes and bobs: the agent needs you. */
export const waiting: Action = {
  name: "waiting",
  place(_, t, env, out) {
    const a = env.along * TAU;
    const r = (0.74 + 0.05 * ((env.line + 0.5) / env.lines - 0.5)) * (1 + 0.04 * Math.sin(t * 2.2));
    rotate(r * Math.cos(a), r * Math.sin(a) + 0.1 * Math.abs(Math.sin(t * 2.2)), 0.16 * Math.sin(a * 2 + t * 1.5 + env.line), 0, 0.15, out);
    out[4] = env.line === 0 && Math.sin(t * 4) > 0 ? 1 : 0;
  },
};
