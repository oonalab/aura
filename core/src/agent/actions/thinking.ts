import type { Action } from "../action.ts";
import { hash, PI, rotate, TAU } from "../math.ts";

/** The lines leave the globe as orbits, each with a bright head, circling at its own tilt. */
export const thinking: Action = {
  name: "thinking",
  place(_, t, env, out) {
    const m = env.line;
    const u = env.along;
    const r = 0.62 + 0.19 * (m % 3);
    const a = -u * TAU * 0.8 + t * (0.9 + 0.35 * (m % 3));
    const inc = 0.5 + 0.9 * hash(m);
    const al = (m / env.lines) * PI;
    const x0 = r * Math.cos(a);
    const z0 = r * Math.sin(a);
    const y1 = -z0 * Math.sin(inc);
    const z1 = z0 * Math.cos(inc);
    const x2 = x0 * Math.cos(al) - y1 * Math.sin(al);
    const y2 = x0 * Math.sin(al) + y1 * Math.cos(al);
    rotate(x2, y2, z1, t * 0.25, 0.3, out);
    out[3] = 0.12 + 0.88 * Math.pow(1 - u, 1.5);
    out[4] = u < 0.12 ? 1 : 0;
  },
};
