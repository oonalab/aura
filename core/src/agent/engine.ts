import type { Action } from "./action.ts";
import { resting } from "./actions/resting.ts";
import type { Body } from "./body.ts";
import { sphere } from "./body/sphere.ts";
import { computeFrame, createState, MORPH_TOTAL } from "./frame.ts";
import { start, stop, unwatchTheme, watchTheme, type Tickable } from "./ticker.ts";

/** Where the agent's colour goes. `mono` is ink only; `accent` lights the active parts. */
export type AgentPaint = "mono" | "accent";

/**
 * Colours a frame after it has been drawn in ink: called every frame with the context, the
 * agent's size in CSS pixels and the current action's name. `@oona/aura/paints` has two.
 */
export type Paint = (ctx: CanvasRenderingContext2D, size: number, action: string) => void;

/** Options for {@link createAgent}. */
export interface AgentOptions {
  /** Rendered size in CSS pixels. Each size band is tuned on its own. Defaults to `64`. */
  size?: number;
  /** How the agent is drawn. Defaults to the dotted sphere. */
  body?: Body;
  /** How many lines the body is made of, from 1 up to what the size allows (6, 9 or 12). Defaults to all. */
  lines?: number;
  /** The actions this agent can take. `resting` is always available. */
  actions?: readonly Action[];
  /** The action to start in, by name. Defaults to `"resting"`. */
  action?: string;
  /** `"mono"` (the default), `"accent"`, or a {@link Paint} function. */
  paint?: AgentPaint | Paint;
  /** Softness of the body from 0 (exact geometry) to 1. Defaults to `0.4`. */
  fluid?: number;
}

/** A running agent. Create one with {@link createAgent}; call `destroy()` when its canvas goes away. */
export interface Agent {
  /** The current action's name. */
  readonly action: string;
  /** Morph to another action by name. Unknown names are ignored. */
  set(action: string): Agent;
  /** Feed a level from 0 to 1 (a voice, a stream). Pass `null` to simulate one. */
  level(value: number | null): Agent;
  /** Change the softness of the body, 0 to 1. */
  fluid(value: number): Agent;
  /** Re-read colours from CSS and redraw. Called for you when the page theme changes. */
  refresh(): Agent;
  /** Stop drawing and release every observer. The agent cannot be used afterwards. */
  destroy(): void;
}

const calm = (): boolean =>
  typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const seconds = (): number => performance.now() / 1000;

/**
 * Draw an agent on a canvas and keep it moving.
 *
 * The agent draws only while its canvas is on screen, shares one frame loop with every other
 * agent, and shows a single still frame when the user prefers reduced motion. Colours come
 * from CSS on the canvas: `--aura-ink` then the text colour; `--aura-accent` then `--primary`.
 *
 * @example
 * ```ts
 * import { createAgent } from "@oona/aura/agent";
 * import { thinking } from "@oona/aura/actions/thinking";
 *
 * const agent = createAgent(canvas, { size: 20, actions: [thinking] });
 * agent.set("thinking");
 * ```
 */
export function createAgent(canvas: HTMLCanvasElement, options: AgentOptions = {}): Agent {
  const size = options.size ?? 64;
  const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
  canvas.width = canvas.height = Math.round(size * dpr);
  canvas.style.width = canvas.style.height = `${size}px`;
  const ctx = canvas.getContext("2d");

  const actions = new Map<string, Action>([[resting.name, resting]]);
  for (const action of options.actions ?? []) actions.set(action.name, action);
  const first = actions.get(options.action ?? "") ?? resting;

  const state = createState(size, options.body ?? sphere, first, options.lines, options.fluid);
  const painter = state.body.painter(state, size);
  const { paint } = options;
  let ink = "";
  let accent = "";
  let startedAt = -99;
  let lastTime = 2;
  let observer: IntersectionObserver | null = null;
  let dead = false;

  function readColours(): void {
    const style = getComputedStyle(canvas);
    ink = style.getPropertyValue("--aura-ink").trim() || style.color;
    accent = style.getPropertyValue("--aura-accent").trim() || style.getPropertyValue("--primary").trim() || ink;
  }

  function render(t: number): void {
    if (!ctx) return;
    if (!ink) readColours();
    computeFrame(state, t, t - startedAt);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    painter.paint(ctx, ink, paint === "accent" ? accent : null);
    if (typeof paint === "function") paint(ctx, size, state.current.name);
  }

  const tickable: Tickable = {
    frame(t, tick) {
      // Small agents draw every other frame: 30 fps is enough in 20 pixels.
      if (state.band.small && tick % 2 === 1) return;
      lastTime = t;
      if (state.snapshot && t - startedAt >= MORPH_TOTAL) state.snapshot = null;
      render(t);
    },
    refresh() {
      ink = "";
      render(lastTime);
    },
  };

  const agent: Agent = {
    get action() {
      return state.current.name;
    },
    set(name) {
      const next = actions.get(name);
      if (dead || !next || next === state.current) return agent;
      const now = seconds();
      if (calm()) {
        state.previous = state.current = next;
        state.snapshot = null;
        render(lastTime);
        return agent;
      }
      // Interrupted mid-morph: start the next one from exactly what is on screen.
      state.snapshot = now - startedAt < MORPH_TOTAL ? state.points.slice() : null;
      state.previous = state.current;
      state.current = next;
      startedAt = now;
      return agent;
    },
    level(value) {
      state.level = value;
      return agent;
    },
    fluid(value) {
      state.fluid = value;
      return agent;
    },
    refresh() {
      if (!dead) tickable.refresh();
      return agent;
    },
    destroy() {
      dead = true;
      observer?.disconnect();
      observer = null;
      stop(tickable);
      unwatchTheme(tickable);
    },
  };

  watchTheme(tickable);
  render(lastTime);
  if (calm()) return agent;
  if (typeof IntersectionObserver === "function") {
    observer = new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1];
      if (entry?.isIntersecting) start(tickable);
      else stop(tickable);
    });
    observer.observe(canvas);
  } else {
    start(tickable);
  }
  return agent;
}
