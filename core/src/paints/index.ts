/**
 * Colour for the agent. The engine draws in ink; a paint colours that frame afterwards, so
 * colour costs nothing unless it is asked for. Pass one as `paint` to `createAgent`.
 *
 * @module
 */
import type { Paint } from "../agent/engine.ts";
import { read, REFRESH } from "./css.ts";
import { MARKS, type Light } from "./lights.ts";
import { MEANING } from "./meaning-map.ts";

export { MARKS, type Light } from "./lights.ts";
export { MEANING } from "./meaning-map.ts";

/** Milliseconds a colour takes to give way to the next when the action changes. */
const FADE = 720;

type Fill = string | CanvasGradient;

// Colour only where the frame already has ink: the shape is the engine's, the hue is ours.
const tint = (ctx: CanvasRenderingContext2D, size: number, fill: Fill, alpha: number): void => {
  ctx.globalCompositeOperation = "source-atop";
  ctx.globalAlpha = alpha;
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, size, size);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
};

/**
 * The spectrum across the body: four colours from corner to corner.
 *
 * Reads `--aura-c1` to `--aura-c4` on the canvas, then shadcn's `--chart-1` to `--chart-4`,
 * then the mark step of cyan, blue, violet and magenta (which follows the scheme when the
 * `aura/lights` item is installed). Use it where the agent is the one lit thing on the
 * surface; a gradient always means light.
 */
export function gradient(): Paint {
  const fallback: Light[] = ["cyan", "blue", "violet", "magenta"];
  let fill: CanvasGradient | null = null;
  let frames = 0;
  return (ctx, size) => {
    if (frames++ % REFRESH === 0 || !fill) {
      const style = getComputedStyle(ctx.canvas);
      // Across the body, not the canvas: the body fills about three fifths of it.
      fill = ctx.createLinearGradient(size * 0.2, size * 0.2, size * 0.8, size * 0.8);
      fallback.forEach((light, i) => {
        const stop = i / 3;
        try {
          fill?.addColorStop(stop, read(style, `--aura-c${i + 1}`, `--chart-${i + 1}`, `--aura-${light}-mark`) || MARKS[light]);
        } catch {
          fill?.addColorStop(stop, MARKS[light]);
        }
      });
    }
    tint(ctx, size, fill, 1);
  };
}

/**
 * The agent takes the colour of what it is doing: violet while it thinks, magenta while it
 * writes, mint when it is done. Colours cross-fade when the action changes; an action with no
 * light stays ink, and `waiting` has none: the surface that holds the question breathes.
 *
 * `lights` maps action names to lights and defaults to {@link MEANING}. Each colour is read
 * from `--aura-<light>-mark` on the canvas (the `aura/lights` registry item sets these for
 * both schemes), then `--aura-<light>`, then {@link MARKS}. Colour is never the only signal:
 * the action's shape carries the same meaning, and a label should say it in words.
 */
export function meaning(lights: Record<string, Light> = MEANING): Paint {
  let action: string | null = null;
  let from = "";
  let to = "";
  let since = 0;
  let frames = 0;
  return (ctx, size, name) => {
    const now = performance.now();
    const changed = name !== action;
    const due = frames++ % REFRESH === 0;
    if (changed || due) {
      const light = lights[name];
      const next = light ? read(getComputedStyle(ctx.canvas), `--aura-${light}-mark`, `--aura-${light}`) || MARKS[light] : "";
      if (changed) {
        from = action === null ? next : to;
        since = now;
        action = name;
      }
      to = next;
    }
    const mixed = Math.min(1, (now - since) / FADE);
    if (from && mixed < 1) tint(ctx, size, from, to ? 1 : 1 - mixed);
    if (to) tint(ctx, size, to, from === to ? 1 : mixed);
  };
}
