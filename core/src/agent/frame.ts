import type { Action, ActionEnv } from "./action.ts";
import type { Body } from "./body.ts";
import { clamp, mix, PI, smooth } from "./math.ts";

/** Values per dot in a frame buffer: x, y, z, alpha, hot. */
export const STRIDE = 5;

/** Seconds a morph takes: every dot eases over `ease`, starting up to `spread` late. */
export const MORPH = { spread: 0.54, ease: 0.72 } as const;
/** Total morph time in seconds. */
export const MORPH_TOTAL = MORPH.spread + MORPH.ease;

/** How dense the body is at a rendered size. Each band is tuned on its own. */
export interface Band {
  /** Below 40 px. */
  readonly small: boolean;
  /** From 40 px to below 110 px. */
  readonly mid: boolean;
  /** The most lines this size can hold legibly. */
  readonly maxLines: number;
  /** Dots in a free body. */
  readonly dots: number;
  /** Dots along one line in a line body. */
  readonly along: number;
  /** Radius of the body in CSS pixels. */
  readonly radius: number;
}

/** The density band for a size in CSS pixels. */
export function bandFor(size: number): Band {
  const small = size < 40;
  const mid = !small && size < 110;
  return {
    small,
    mid,
    maxLines: small ? 6 : mid ? 9 : 12,
    dots: small ? 70 : mid ? 160 : 280,
    along: small ? 24 : mid ? 40 : 56,
    radius: size * (small ? 0.36 : 0.31),
  };
}

/** Everything one frame is computed from. The engine owns one; `still()` builds one. */
export interface FrameState {
  /** The density band for the agent's size. */
  readonly band: Band;
  /** How the dots are arranged and drawn. */
  readonly body: Body;
  /** Lines in use: the requested number, capped by the band. */
  readonly lines: number;
  /** Dots in the buffer. */
  readonly count: number;
  /** The frame buffer, `count * STRIDE` long. */
  readonly points: Float32Array;
  /** The action being morphed to, or held. */
  current: Action;
  /** The action being morphed from. Equal to `current` when settled. */
  previous: Action;
  /** A copy of the buffer from the moment a morph was interrupted, or null. */
  snapshot: Float32Array | null;
  /** 0 is exact geometry, 1 the softest. */
  fluid: number;
  /** Input level 0..1, or null to simulate one. */
  level: number | null;
}

/** Build the state for one agent. `lines` defaults to all the size allows. */
export function createState(size: number, body: Body, action: Action, lines?: number, fluid = 0.4): FrameState {
  const band = bandFor(size);
  const used = Math.max(1, Math.min(band.maxLines, Math.round(lines ?? band.maxLines)));
  const count = body.count(band, used);
  return {
    band,
    body,
    lines: used,
    count,
    points: new Float32Array(count * STRIDE),
    current: action,
    previous: action,
    snapshot: null,
    fluid,
    level: null,
  };
}

const from = new Float32Array(STRIDE);
const to = new Float32Array(STRIDE);
const env = { count: 0, lines: 0, line: 0, along: 0, level: 0 };

/* A slow field that bends the body so it never looks machined. Three lobes drift across it;
   each dot swells or sinks with them, more while the body is between two actions. */
function soften(p: Float32Array, i: number, t: number, amount: number): void {
  if (amount < 0.002) return;
  const x = p[i];
  const y = p[i + 1];
  const z = p[i + 2];
  const len = Math.hypot(x, y, z) || 1;
  const ux = x / len;
  const uy = y / len;
  const uz = z / len;
  const k =
    1 +
    amount *
      (0.5 * Math.sin(3.3 * ux + 2.2 * uy + t * 0.8) +
        0.35 * Math.sin(2.8 * uz - 3.4 * ux + t * 1.1 + 1) +
        0.25 * Math.sin(4.2 * uy + 2.3 * uz + t * 1.5 + 2) -
        0.05);
  p[i] = x * k + amount * 0.1 * Math.sin(2.3 * y + t * 1.2);
  p[i + 1] = y * k + amount * 0.08 * Math.sin(1.9 * x - t * 0.9);
  p[i + 2] = z * k;
}

const placer = (action: Action, free: boolean): Action["place"] =>
  free && action.scatter ? action.scatter : action.place;

/**
 * Fill `state.points` for time `t`, `elapsed` seconds into the morph from `previous` to
 * `current`. Pure: no DOM, no allocation.
 */
export function computeFrame(state: FrameState, t: number, elapsed: number): void {
  const { body, points, snapshot, count } = state;
  env.count = count;
  env.lines = state.lines;
  env.level = clamp(
    state.level ?? 0.5 + 0.32 * Math.sin(t * 5.1) * Math.sin(t * 1.7 + 1) + 0.16 * Math.sin(t * 11.3),
  );
  const current = placer(state.current, body.free);
  const previous = placer(state.previous, body.free);
  const fluid = 0.3 * clamp(state.fluid);
  const settled = elapsed >= MORPH_TOTAL;
  const view: ActionEnv = env;
  for (let s = 0; s < count; s++) {
    const i = s * STRIDE;
    body.locate(s, env);
    to[3] = 1;
    to[4] = 0;
    current(s, t, view, to);
    const e = settled ? 1 : smooth(clamp((elapsed - body.delay(s, view)) / MORPH.ease));
    if (e < 1) {
      if (snapshot) {
        for (let q = 0; q < STRIDE; q++) from[q] = snapshot[i + q];
      } else {
        from[3] = 1;
        from[4] = 0;
        previous(s, t, view, from);
      }
      // Dots travel rather than fade, with a small twist and swell on the way.
      const arc = Math.sin(PI * e);
      const swell = 1 + 0.12 * arc;
      const x = mix(from[0], to[0], e) * swell;
      const z = mix(from[2], to[2], e) * swell;
      const c = Math.cos(0.7 * arc);
      const sn = Math.sin(0.7 * arc);
      points[i] = x * c + z * sn;
      points[i + 1] = mix(from[1], to[1], e) * swell;
      points[i + 2] = -x * sn + z * c;
      points[i + 3] = mix(from[3], to[3], e);
      points[i + 4] = mix(from[4], to[4], e);
      soften(points, i, t, fluid * (1 + 1.3 * arc));
    } else {
      for (let q = 0; q < STRIDE; q++) points[i + q] = to[q];
      soften(points, i, t, fluid);
    }
  }
}

/** Perspective distance, in body radii. */
export const FOCAL = 3.6;
/** Paint buckets: 4 depths × 2 (active or not) × 3 fades, in paint order. */
export const BUCKETS = 24;
/** How near a point is, 0 (far) to 1. */
export const nearness = (z: number): number => clamp((z + 1.15) / 2.3);
/** Depth step 0..3 for a nearness. */
export const depthStep = (d: number): number => (d < 0.3 ? 0 : d < 0.5 ? 1 : d < 0.72 ? 2 : 3);
/** Fade step 0..2 for a dot's own alpha. */
export const fadeStep = (alpha: number): number => (alpha < 0.4 ? 0 : alpha < 0.75 ? 1 : 2);
/** Opacity multiplier per fade step. */
export const FADE = [0.4, 0.75, 1] as const;
/** Bodies with few lines draw heavier, so one line still reads. */
export const fewer = (lines: number, gain: number): number => 1 + gain * clamp((5 - lines) / 4);
