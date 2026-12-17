import type { Action } from "../action.ts";
import { clamp, fract, mix, PI, rotate, smooth } from "../math.ts";

const W = 0.95;
const H = 0.75;

/** The lines become pages, turning one after another. */
export const researching: Action = {
  name: "researching",
  place(_, t, env, out) {
    const m = env.line;
    const M = env.lines;
    // Walk the outline of a page: bottom edge, fore edge, top edge, spine.
    const s0 = env.along * (2 * W + 4 * H);
    let px: number;
    let py: number;
    if (s0 < W) {
      px = s0;
      py = -H;
    } else if (s0 < W + 2 * H) {
      px = W;
      py = -H + (s0 - W);
    } else if (s0 < 2 * W + 2 * H) {
      px = W - (s0 - W - 2 * H);
      py = H;
    } else {
      px = 0;
      py = H - (s0 - 2 * W - 2 * H);
    }
    const back = Math.floor(t / 3.4) % 2 === 1;
    let turned = smooth(clamp((fract(t / 3.4) * (M * 0.45 + 2.2) - (back ? M - 1 - m : m) * 0.45) / 1.6));
    if (back) turned = 1 - turned;
    const th = mix(0.2 + m * 0.025, PI - 0.2 - (M - 1 - m) * 0.025, turned);
    rotate(px * Math.cos(th), py, px * Math.sin(th), 0, 0.5, out);
    out[1] -= 0.05;
    out[4] = Math.sin(PI * turned) > 0.6 ? 1 : 0;
  },
};
