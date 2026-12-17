import type { Action } from "../action.ts";
import { clamp, fract, mix, rotate, smooth, TAU } from "../math.ts";

// Each shape: scale, squareness, taper, twist. Sphere, cube, pyramid, twisted tower.
const SHAPES = [
  [0.95, 0, 0, 0],
  [0.72, 1, 0, 0],
  [0.85, 1, 1, 0],
  [0.62, 1, 0, 1.5],
] as const;

/** The lines shape-shift: sphere, cube, pyramid, twisted tower, and round again. */
export const creating: Action = {
  name: "creating",
  place(_, t, env, out) {
    const c = t / 1.9;
    const from = SHAPES[Math.floor(c) % 4];
    const to = SHAPES[(Math.floor(c) + 1) % 4];
    const e = smooth(clamp((fract(c) - 0.45) / 0.55));
    const scale = mix(from[0], to[0], e);
    const square = mix(from[1], to[1], e);
    const yv = ((env.line + 0.5) / env.lines) * 2 - 1;
    const round = Math.sqrt(Math.max(0, 1 - yv * yv));
    const r = scale * mix(mix(round, 1, square), 0.06 + 0.94 * (1 - (yv + 1) / 2), mix(from[2], to[2], e));
    const a = env.along * TAU + mix(from[3], to[3], e) * yv;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const n = Math.max(Math.abs(ca), Math.abs(sa));
    rotate(r * mix(ca, ca / n, square * 0.999), yv * scale, r * mix(sa, sa / n, square * 0.999), t * 0.5, 0.45, out);
    out[4] = e > 0.02 && e < 0.98 && env.line === env.lines - 1 ? 1 : 0;
  },
};
