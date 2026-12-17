import type { Action } from "../action.ts";
import { fract, rotate, TAU } from "../math.ts";

/** Lines stand up as a ring of levels; a light sweeps round as it records. */
export const recording: Action = {
  name: "recording",
  place(_, t, env, out) {
    const m = env.line;
    const ph = (m / env.lines) * TAU - t * 0.25;
    const r = 0.56 + env.along * (0.2 + 0.36 * env.level * (0.5 + 0.5 * Math.sin(m * 2.3 + t * 6)));
    rotate(r * Math.cos(ph), r * Math.sin(ph), 0, 0.2 * Math.sin(t * 0.5), 0.35, out);
    out[4] = fract((-ph + t * 1.8) / TAU) < 0.12 || m === 0 ? 1 : 0;
  },
};
