import type { ActionEnv } from "./action.ts";
import type { Band, FrameState } from "./frame.ts";

/** Draws one computed frame onto a canvas. Created once per agent so it can reuse its buffers. */
export interface Painter {
  /** Paint the frame in `ink`; active parts take `accent` when it is given. */
  paint(ctx: CanvasRenderingContext2D, ink: string, accent: string | null): void;
}

/**
 * How the agent's dots are arranged and drawn. The sphere is built in; `lines` and
 * `dottedLines` are separate entries (`@oona/aura/bodies/*`).
 */
export interface Body {
  /** A stable name, for debugging and data attributes. */
  readonly name: string;
  /** True when the dots are free rather than ordered along lines; such bodies use `Action.scatter`. */
  readonly free: boolean;
  /** How many dots the body needs at a size band for a number of lines. */
  count(band: Band, lines: number): number;
  /** Set `env.line` and `env.along` for a dot. */
  locate(index: number, env: { -readonly [K in keyof ActionEnv]: ActionEnv[K] }): void;
  /** Seconds a dot waits before it starts to morph, so the body moves as one thing. */
  delay(index: number, env: ActionEnv): number;
  /** A painter bound to one agent's frame state. */
  painter(state: FrameState, size: number): Painter;
  /** The frame as SVG elements in `currentColor`, without the `<svg>` wrapper. */
  svg(state: FrameState, size: number): string;
}
