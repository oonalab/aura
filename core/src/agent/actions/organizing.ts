import type { Action } from "../action.ts";
import { clamp, fract, hash, mix, rotate, smooth, TAU } from "../math.ts";

/** Loose lines drift, then settle in order, shortest to longest. */
export const organizing: Action = {
  name: "organizing",
  place(_, t, env, out) {
    const m = env.line;
    const u = env.along;
    const c = fract(t / 3.6);
    const v = (m + 0.5) / env.lines;
    const s = smooth(clamp((c - 0.12 - 0.25 * v) / 0.35)) * (1 - smooth(clamp((c - 0.86) / 0.14)));
    const d1 = hash(m) * TAU + t * 0.4;
    const d2 = (hash(m + 9) - 0.5) * 2;
    const len = (u - 0.5) * 1.3;
    const ax = (hash(m + 3) - 0.5) * 0.7 + len * Math.cos(d1) * Math.cos(d2);
    const ay = (hash(m + 5) - 0.5) * 0.9 + len * Math.sin(d2) * 0.8;
    const az = len * Math.sin(d1) * Math.cos(d2);
    rotate(mix(ax, (u * 2 - 1) * (0.2 + 0.68 * v), s), mix(ay, 0.8 - v * 1.6, s), mix(az, 0, s), 0.3 * Math.sin(t * 0.4), 0.2, out);
    out[4] = s > 0.95 && m === env.lines - 1 ? 1 : 0;
  },
};
