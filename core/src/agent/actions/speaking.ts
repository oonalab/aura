import type { Action } from "../action.ts";
import { fract, PI, rotate, TAU } from "../math.ts";

/** Rings flow out from the centre, rippling with `level`. */
export const speaking: Action = {
  name: "speaking",
  place(_, t, env, out) {
    const f = fract(env.line / env.lines + t * 0.32);
    const a = env.along * TAU;
    const r = (0.12 + f) * (1 + 0.07 * env.level * Math.sin(5 * a + t * 7 + env.line));
    rotate(r * Math.cos(a), r * Math.sin(a), 0, 0.25 * Math.sin(t * 0.6), 0.25, out);
    out[3] = Math.pow(Math.sin(PI * f), 0.7);
    out[4] = env.line === 0 ? 1 : 0;
  },
};
