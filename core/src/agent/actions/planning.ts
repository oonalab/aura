import type { Action } from "../action.ts";
import { fract, PI, rotate, smooth } from "../math.ts";

const PATH = [
  [0, 0],
  [0, 1],
  [1, 1],
  [1, 0],
] as const;

/** The lines lay down as a board. One cell lifts, then the next, step by step. */
export const planning: Action = {
  name: "planning",
  place(_, t, env, out) {
    const m = env.line;
    const u = env.along;
    const yaw = 0.55 + 0.2 * Math.sin(t * 0.3);
    if (env.lines < 4) {
      // Too few lines for a grid: parallel rows, with a bright run stepping from row to row.
      const z = env.lines > 1 ? -0.6 + (m * 1.2) / (env.lines - 1) : 0;
      const x = (u * 2 - 1) * 0.8;
      const c = fract(t * 0.7);
      const hot = Math.floor(t * 0.7) % env.lines === m && Math.abs(x - (-0.8 + c * 1.6)) < 0.22 ? 1 : 0;
      rotate(x, hot ? 0.14 * Math.sin(PI * c) : 0, z, yaw, 0.95, out);
      out[4] = hot;
      return;
    }
    const nh = Math.ceil(env.lines / 2);
    const nv = env.lines - nh;
    const cell = PATH[Math.floor(t * 1.4) % 4];
    const ch = Math.min(cell[0], nh - 2);
    const cv = Math.min(cell[1], nv - 2);
    const span = 1.6;
    let x: number;
    let z: number;
    let hot = 0;
    if (m < nh) {
      z = -0.8 + (m * span) / (nh - 1);
      x = (u * 2 - 1) * 0.8;
      const x0 = -0.8 + (cv * span) / (nv - 1);
      const x1 = -0.8 + ((cv + 1) * span) / (nv - 1);
      if ((m === ch || m === ch + 1) && x >= x0 - 0.01 && x <= x1 + 0.01) hot = 1;
    } else {
      const j = m - nh;
      x = -0.8 + (j * span) / (nv - 1);
      z = (u * 2 - 1) * 0.8;
      const z0 = -0.8 + (ch * span) / (nh - 1);
      const z1 = -0.8 + ((ch + 1) * span) / (nh - 1);
      if ((j === cv || j === cv + 1) && z >= z0 - 0.01 && z <= z1 + 0.01) hot = 1;
    }
    const lift = hot ? 0.16 * Math.sin(PI * smooth(fract(t * 1.4))) : 0;
    rotate(x, lift, z, yaw, 0.95, out);
    out[4] = hot;
  },
};
