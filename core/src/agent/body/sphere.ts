import type { Body } from "../body.ts";
import { FADE, fewer, MORPH, type FrameState } from "../frame.ts";
import { hash } from "../math.ts";
import { dotPainter, dotSvg, type DotStyle } from "./dots.ts";

const styleFor = (state: FrameState, size: number): DotStyle => {
  const { band } = state;
  const base =
    Math.max(0.7, size * (band.small ? 0.03 : band.mid ? 0.0125 : 0.0095)) * fewer(state.lines, 0.3);
  return {
    radius: (near, scale, hot) => base * (0.5 + 0.8 * near) * scale * (hot ? 1.35 : 1),
    opacity: (depth, fade, hot) => (0.2 + 0.8 * (depth / 3)) * FADE[fade] + (hot ? 0.25 : 0),
  };
};

/**
 * The dotted sphere: free dots that spread over a globe at rest and gather onto each
 * action's shape. Every dot sets off a little late, so morphs move like a swarm. The default
 * body.
 */
export const sphere: Body = {
  name: "sphere",
  free: true,
  count: (band) => band.dots,
  locate(index, env) {
    env.line = index % env.lines;
    env.along = (Math.floor(index / env.lines) + 0.5) / Math.ceil(env.count / env.lines);
  },
  delay(index) {
    const h = hash(index + 0.5);
    return MORPH.spread * h * h;
  },
  painter: (state, size) => dotPainter(state, size, styleFor(state, size)),
  svg: (state, size) => dotSvg(state, size, styleFor(state, size)),
};
