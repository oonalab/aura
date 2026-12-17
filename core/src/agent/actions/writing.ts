import type { Action } from "../action.ts";
import { clamp, fract, rotate, rowsFor, smooth } from "../math.ts";

/** How visible a row is before the pen reaches it. Enough to read as lines waiting to be written. */
const UNWRITTEN = 0.22;

/**
 * The lines become rows of handwriting. Every row is there from the start, faint; a bright
 * pen runs along one row after another and what it has passed turns to full ink.
 *
 * The rows stay on screen for the whole cycle, so the action reads at 20 px and at the first
 * moment it is shown, not only once several rows are written.
 */
export const writing: Action = {
  name: "writing",
  place(_, t, env, out) {
    const m = env.line;
    const rows = rowsFor(env.lines);
    const r = m % rows;
    // Lines beyond the rows double up on them, half a step along, so small bodies get denser rows.
    const u = Math.min(1, env.along + (m >= rows ? (0.5 * env.lines) / env.count : 0));
    const period = rows * 1.15;
    const phase = fract(t / period);
    const at = phase * rows;
    const current = Math.floor(at);
    // The whole page fades out and back at the end of a cycle, then the pen starts again.
    const fade = 1 - smooth(clamp((phase - 0.93) / 0.07));
    const written = r < current ? 1 : r === current ? smooth(fract(at)) : 0;
    const length = (r === rows - 1 ? 0.55 : 0.85 + 0.15 * Math.sin(r * 3)) * 1.8;
    const x = -0.9 + u * length;
    const row = rows > 1 ? 0.55 - (r * 1.1) / (rows - 1) : 0;
    const y = row + 0.055 * Math.sin(x * 34 + r * 2) + 0.025 * Math.sin(x * 11 + r);
    rotate(x, y, 0.08 * Math.sin(x * 3 + r), -0.25, 0.18, out);
    out[3] = (u <= written ? 1 : UNWRITTEN) * (UNWRITTEN + (1 - UNWRITTEN) * fade);
    out[4] = r === current && Math.abs(u - written) < 0.09 ? 1 : 0;
  },
};
