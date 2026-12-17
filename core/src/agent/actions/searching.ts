import type { Action } from "../action.ts";
import { fibonacci, PI, rotate, TAU } from "../math.ts";

/** The globe looks around while a scan band sweeps it and swells where it passes. */
export const searching: Action = {
  name: "searching",
  place(_, t, env, out) {
    const ph = ((env.line + 0.5) / env.lines) * PI;
    const y = Math.cos(ph);
    const d = y - Math.sin(t * 1.6) * 0.9;
    const r = Math.sin(ph) * (1 + 0.16 * Math.exp((-d * d) / 0.02));
    const a = env.along * TAU;
    rotate(r * Math.cos(a), y, r * Math.sin(a), t * 0.6, 0.35 + 0.22 * Math.sin(t * 0.9), out);
    out[0] += 0.12 * Math.sin(t * 1.3);
    out[4] = Math.exp((-d * d) / 0.012) > 0.5 ? 1 : 0;
  },
  scatter(i, t, env, out) {
    fibonacci(i, env.count, out);
    const d = out[1] - Math.sin(t * 1.6) * 0.9;
    const k = Math.exp((-d * d) / 0.02);
    const b = 0.95 * (1 + 0.16 * k);
    rotate(out[0] * b, out[1] * 0.95, out[2] * b, t * 0.6, 0.35 + 0.22 * Math.sin(t * 0.9), out);
    out[0] += 0.12 * Math.sin(t * 1.3);
    out[4] = k > 0.5 ? 1 : 0;
  },
};
