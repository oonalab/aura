import type { Action } from "../action.ts";
import { fibonacci, hash, PI, rotate, TAU } from "../math.ts";

const shiver = (t: number): number => Math.max(0, 1 - (t % 2.6) / 1.1);

/** The globe stops and tangles, shivering, its lines knocked out of place. */
export const stuck: Action = {
  name: "stuck",
  place(_, t, env, out) {
    const m = env.line;
    const u = env.along;
    const k = shiver(t);
    const th = (m / env.lines) * PI + 0.45 * Math.sin(m * 3.1);
    const a = u * TAU;
    rotate(
      Math.sin(a) * Math.cos(th) + 0.07 * k * Math.sin(t * 31 + m * 5 + u * 20),
      Math.cos(a) * (0.92 - 0.06 * hash(m)) + 0.05 * k * Math.cos(t * 27 + m * 3 + u * 17) - 0.08,
      Math.sin(a) * Math.sin(th),
      0.9,
      0.42,
      out,
    );
    out[4] = m === 0 ? 1 : 0;
  },
  scatter(i, t, env, out) {
    fibonacci(i, env.count, out);
    const k = shiver(t);
    const h = hash(i);
    rotate(
      out[0] * 0.95 + 0.07 * k * Math.sin(t * 31 + i),
      out[1] * 0.9 - 0.1 * h * (1 - out[1]) + 0.05 * k * Math.cos(t * 27 + i * 3),
      out[2] * 0.95,
      0.9,
      0.3,
      out,
    );
    out[4] = h < 0.08 ? 1 : 0;
  },
};
