import type { Body } from "../body.ts";

/** Opacity per depth step for bodies drawn as lines. */
export const LINE_DEPTH = [0.16, 0.34, 0.6, 0.95] as const;

/** The parts of a body shared by everything arranged along lines: dots ordered line by line. */
export const lineLayout: Pick<Body, "free" | "count" | "locate" | "delay"> = {
  free: false,
  count: (band, lines) => lines * band.along,
  locate(index, env) {
    const per = env.count / env.lines;
    env.line = Math.floor(index / per);
    env.along = (index % per) / (per - 1);
  },
  // Lines start one after another, and the change runs along each line.
  delay: (_, env) => 0.32 * (env.line / env.lines) + 0.22 * env.along,
};
