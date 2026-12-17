import type { Action } from "../action.ts";
import { clamp, fract, mix, PI, rotate, rowsFor, smooth } from "../math.ts";

/** The lines become cut clips. One lifts out and trades places with another, then returns. */
export const editing: Action = {
  name: "editing",
  place(_, t, env, out) {
    const u = env.along;
    const rows = rowsFor(env.lines);
    const r = env.line % rows;
    const ph = fract(t / 2.6);
    const a = Math.floor(t / 2.6) % rows;
    const b = rows > 2 ? (a + 2) % rows : (a + 1) % rows;
    const swap = ph < 0.5 ? smooth(clamp((ph - 0.08) / 0.32)) : 1 - smooth(clamp((ph - 0.58) / 0.32));
    const arc = Math.sin(PI * swap);
    const rowY = (i: number): number => (rows > 1 ? 0.6 - (i * 1.2) / (rows - 1) : 0);
    let y = rowY(r);
    let z = 0;
    let moving = false;
    if (rows === 1) {
      z = 0.4 * arc;
      y += 0.25 * arc;
      moving = true;
    } else if (r === a) {
      y = mix(rowY(a), rowY(b), swap);
      z = 0.5 * arc;
      moving = true;
    } else if (r === b) {
      y = mix(rowY(b), rowY(a), swap);
      z = -0.3 * arc;
      moving = true;
    }
    const cut = Math.abs(u - (0.32 + 0.1 * Math.sin(r * 1.7))) < 0.035 || Math.abs(u - (0.68 + 0.08 * Math.cos(r * 2.3))) < 0.035;
    rotate(-0.9 + u * 1.8 * (0.75 + 0.25 * Math.sin(r * 2.1)), y, z, -0.3, 0.25, out);
    out[3] = env.line < rows && !cut ? 1 : 0;
    out[4] = moving && swap > 0.05 ? 1 : 0;
  },
};
