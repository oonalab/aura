import type { Action } from "../action.ts";
import { PI, rotate, TAU } from "../math.ts";

/** The globe opens into a voice wave. Its height follows `level`. */
export const listening: Action = {
  name: "listening",
  place(_, t, env, out) {
    const v = env.line / env.lines;
    const u = env.along;
    const envelope = Math.pow(Math.sin(PI * u), 1.5);
    const amp = (0.14 + 0.62 * env.level) * (0.6 + 0.4 * Math.sin(v * 7.1 + t * 0.9));
    const w = u * TAU * 1.4 - t * 5;
    rotate((u * 2 - 1) * 1.15, envelope * amp * Math.sin(w + v * PI), envelope * 0.45 * Math.cos(w + v * TAU), 0.15 * Math.sin(t * 0.5), 0.2, out);
    out[4] = env.line === 0 ? 1 : 0;
  },
};
