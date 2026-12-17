import type { Body } from "../body.ts";
import { FADE, fewer, type FrameState } from "../frame.ts";
import { dotPainter, dotSvg, type DotStyle } from "./dots.ts";
import { LINE_DEPTH, lineLayout } from "./line-layout.ts";

const styleFor = (state: FrameState, size: number): DotStyle => {
  const { band } = state;
  const base =
    Math.max(0.75, size * (band.small ? 0.042 : band.mid ? 0.0135 : 0.0085)) * fewer(state.lines, 0.35);
  const hotScale = band.small ? 1.2 : 1.45;
  return {
    radius: (near, _, hot) => base * (0.55 + 0.7 * near) * (hot ? hotScale : 1),
    opacity: (depth, fade, hot) => LINE_DEPTH[depth] * FADE[fade] + (hot ? 0.3 : 0),
    closeLoops: true,
  };
};

/** The same lines as the `lines` body, drawn as rows of dots. */
export const dottedLines: Body = {
  name: "dotted-lines",
  ...lineLayout,
  painter: (state, size) => dotPainter(state, size, styleFor(state, size)),
  svg: (state, size) => dotSvg(state, size, styleFor(state, size)),
};
