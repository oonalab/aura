import type { Action } from "../action.ts";
import { fibonacci, meridian, rotate } from "../math.ts";

const pulse = (t: number): number => 1 + 0.07 * Math.exp(-Math.pow(((t % 3) - 0.3) / 0.12, 2));

/** Back to the globe, still, lit for a moment with one soft pulse. */
export const done: Action = {
  name: "done",
  place(_, t, env, out) {
    meridian(env.line, env.lines, env.along, out);
    const b = pulse(t);
    rotate(out[0] * b, out[1] * b, out[2] * b, 0.55, 0.42, out);
    out[4] = t % 3 < 1.4 || env.line === 0 ? 1 : 0;
  },
  scatter(i, t, env, out) {
    fibonacci(i, env.count, out);
    const b = 0.95 * pulse(t);
    rotate(out[0] * b, out[1] * b, out[2] * b, 0.55, 0.3, out);
    out[4] = t % 3 < 1.4 ? 1 : 0;
  },
};
