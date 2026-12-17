import type { Action } from "../action.ts";
import { clamp, fract, PI, rotate, smooth } from "../math.ts";

const NODES = 7;
const nodeY = (i: number): number => 1 - (2 * (i + 0.5)) / NODES;

/** Arcs reach from point to point across the globe, drawing a network. */
export const connecting: Action = {
  name: "connecting",
  place(_, t, env, out) {
    const m = env.line;
    const u = env.along;
    const ia = m % NODES;
    let ib = (m * 3 + 2) % NODES;
    if (ib === ia) ib = (ia + 1) % NODES;
    const ay = nodeY(ia);
    const by = nodeY(ib);
    const ar = Math.sqrt(1 - ay * ay);
    const br = Math.sqrt(1 - by * by);
    const ax = Math.cos(ia * 2.39996) * ar;
    const az = Math.sin(ia * 2.39996) * ar;
    const bx = Math.cos(ib * 2.39996) * br;
    const bz = Math.sin(ib * 2.39996) * br;
    // A great-circle arc from node a to node b, lifted off the globe in the middle.
    const angle = Math.acos(clamp(ax * bx + ay * by + az * bz, -0.999, 0.999));
    const wa = Math.sin((1 - u) * angle) / Math.sin(angle);
    const wb = Math.sin(u * angle) / Math.sin(angle);
    const lift = 0.85 * (1 + 0.35 * Math.sin(PI * u));
    rotate((ax * wa + bx * wb) * lift, (ay * wa + by * wb) * lift, (az * wa + bz * wb) * lift, t * 0.3, 0.35, out);
    const c = fract(t * 0.32 + (m / env.lines) * 0.6);
    const head = smooth(clamp(c / 0.45));
    const tail = smooth(clamp((c - 0.55) / 0.45));
    out[3] = clamp((head - u) * 14) * clamp((u - tail) * 14);
    out[4] = Math.abs(u - head) < 0.08 ? 1 : 0;
  },
};
