import type { Action } from "../action.ts";
import { hash, rotate } from "../math.ts";

/** The lines stand in a row as bars that rise and fall as the agent measures. */
export const analyzing: Action = {
  name: "analyzing",
  place(_, t, env, out) {
    const m = env.line;
    const k = (0.5 + 0.5 * Math.sin(t * 1.9 - m * 0.8)) * (0.55 + 0.45 * hash(m + 2));
    rotate(((m + 0.5) / env.lines - 0.5) * 1.75, -0.72 + env.along * (0.18 + 1.35 * k), 0.22 * Math.sin(m * 0.9), 0.35 * Math.sin(t * 0.45), 0.2, out);
    out[4] = k > 0.8 ? 1 : 0;
  },
};
