/**
 * The `glow` paint: the agent drawn as light. Pass it as `paint` to `createAgent`.
 *
 * @module
 */
import type { Paint } from "../agent/engine.ts";
import { read, REFRESH } from "./css.ts";
import { MARKS, WARM } from "./lights.ts";

/** Options for {@link glow}. */
export interface GlowOptions {
  /**
   * A canvas to copy each finished frame into, for CSS to blur into a halo. The paint sizes
   * it to match and never blurs it itself. Without one, it uses the canvas just before the
   * agent's when that one has the class `aura-agent-bloom` (the `AuraAgent` `bloom` prop
   * renders it).
   */
  bloom?: HTMLCanvasElement | null;
}

/** The class that marks the canvas just before an agent's as its bloom layer. */
const BLOOM = "aura-agent-bloom";
/** Radians per millisecond the spectrum turns round the body. */
const TURN = 8e-5;
/** How much of the frame is added back onto itself, so dense ink runs white-hot. */
const CORE = 0.5;

const NAMES = ["warm", "magenta", "violet", "blue", "cyan"] as const;
const FALLBACK = [WARM, MARKS.magenta, MARKS.violet, MARKS.blue, MARKS.cyan];
/* Round the body from the top: warm, magenta, violet, blue, ice, then back the same way. */
const LOOP = [0, 1, 2, 3, 4, 2, 1, 0];

const bloomOf = (canvas: HTMLCanvasElement): HTMLCanvasElement | null => {
  const before = canvas.previousElementSibling;
  return before?.localName === "canvas" && before.classList.contains(BLOOM) ? (before as HTMLCanvasElement) : null;
};

/* The spectrum loop as a gradient centred on the origin in body units, so it serves every size. */
function spectrum(ctx: CanvasRenderingContext2D): CanvasGradient {
  const style = getComputedStyle(ctx.canvas);
  const colours = NAMES.map((name, i) => read(style, `--aura-c${i + 1}`, `--aura-${name}`) || FALLBACK[i]);
  const fill =
    typeof ctx.createConicGradient === "function"
      ? ctx.createConicGradient(-Math.PI / 2, 0, 0)
      : ctx.createLinearGradient(0, -1, 0, 1);
  LOOP.forEach((c, i) => {
    try {
      fill.addColorStop(i / 7, colours[c]);
    } catch {
      fill.addColorStop(i / 7, FALLBACK[c]);
    }
  });
  return fill;
}

/**
 * The agent as light: the spectrum runs round the body by angle (warm at the top, through
 * magenta, violet and blue to ice, and back) and turns slowly, and where ink is dense it runs
 * white-hot. Works with every body and every action; made for dark surfaces.
 *
 * Reads `--aura-c1` to `--aura-c5` on the canvas, then `--aura-warm`, `--aura-magenta`,
 * `--aura-violet`, `--aura-blue` and `--aura-cyan`, then built-in values. Given a `bloom`
 * canvas, it copies each frame there; blur that canvas with CSS for the halo.
 */
export function glow(options: GlowOptions = {}): Paint {
  let fill: CanvasGradient | null = null;
  let frames = 0;
  return (ctx, size) => {
    const canvas = ctx.canvas;
    if (frames++ % REFRESH === 0 || !fill) fill = spectrum(ctx);
    const current = fill;
    ctx.save();
    // Colour only where the frame already has ink.
    ctx.globalCompositeOperation = "source-atop";
    ctx.translate(size / 2, size / 2);
    ctx.rotate(performance.now() * TURN);
    ctx.scale(size, size);
    ctx.fillStyle = current;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
    // The frame added onto itself: overlaps and dense ink lift towards white.
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = CORE;
    ctx.drawImage(canvas, 0, 0, size, size);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    const bloom = options.bloom ?? bloomOf(canvas);
    const mirror = bloom?.getContext("2d");
    if (!bloom || !mirror) return;
    if (bloom.width !== canvas.width) bloom.width = canvas.width;
    if (bloom.height !== canvas.height) bloom.height = canvas.height;
    mirror.clearRect(0, 0, bloom.width, bloom.height);
    mirror.drawImage(canvas, 0, 0);
  };
}
