import type { Action } from "../action.ts";
import { fibonacci, meridian, rotate } from "../math.ts";

/** The face: a globe turning slowly and breathing, with one signature line in front. */
export const resting: Action = {
  name: "resting",
  place(_, t, env, out) {
    meridian(env.line, env.lines, env.along, out);
    const b = 1 + 0.025 * Math.sin(t * 1.4);
    rotate(out[0] * b, out[1] * b, out[2] * b, t * 0.35, 0.42, out);
    out[4] = env.line === 0 ? 1 : 0;
  },
  scatter(i, t, env, out) {
    fibonacci(i, env.count, out);
    const b = 0.95 * (1 + 0.025 * Math.sin(t * 1.4));
    rotate(out[0] * b, out[1] * b, out[2] * b, t * 0.3, 0.3, out);
  },
};
