import type { Action, ActionEnv } from "../action.ts";
import { fibonacci, fract, hash, rotate, TAU } from "../math.ts";

/** Radius of the ring, in body radii. */
const RADIUS = 0.86;

/* A slow, uneven bend of angle `a`: low harmonics drifting at unrelated speeds. Whole
   harmonics only, so a loop still closes. `d` offsets one line from the next. */
const wobble = (a: number, t: number, d: number, depth: number): number =>
  depth *
  (0.11 * Math.sin(2 * a + t * 0.83 + d) +
    0.075 * Math.sin(3 * a - t * 1.21 + d * 1.7 + 1) +
    0.04 * Math.sin(5 * a + t * 1.93 + d * 2.3) +
    0.05 * Math.sin(a - t * 0.47 + d));

/* One ring-shaped action. `gain` scales the level it hears; `think` holds the loops round and
   close, and sends a bright head round each one. */
function ring(name: string, gain: number, think: boolean): Action {
  const voice = (env: ActionEnv): number => (think ? 0.1 : gain * env.level);
  const depth = (level: number): number => 0.65 * (0.45 + 1.15 * level) * (think ? 0.3 : 1);
  return {
    name,
    place(_, t, env, out) {
      const k = env.line;
      const a = env.along * TAU;
      const level = voice(env);
      // Each loop tilts off the view axis about its own in-plane axis; a voice opens them up.
      const axis = k * 0.95 + t * 0.16 * (k % 2 ? 1 : -1);
      const open = think ? 0.12 : 0.2 + 0.95 * level;
      const tilt = (0.1 + 0.52 * hash(k)) * open * 1.32 * (0.75 + 0.25 * Math.sin(t * 0.5 + k * 1.7));
      const r = RADIUS * (1 + (0.05 * k) / env.lines + wobble(a + axis, t, k * 0.6, depth(level)));
      const u = r * Math.cos(a - axis);
      const v = r * Math.sin(a - axis);
      const c = Math.cos(axis);
      const s = Math.sin(axis);
      const squash = Math.cos(tilt);
      out[0] = c * u - s * v * squash;
      out[1] = s * u + c * v * squash;
      out[2] = v * Math.sin(tilt);
      if (!think) return;
      // How far behind the head this dot is, as a share of the loop.
      const back = fract((t * 2.4 - axis - a) / TAU);
      const hot = back < 0.22 ? (1 - back / 0.22) ** 2 : 0;
      out[3] = 0.5 + 0.5 * hot;
      out[4] = hot > 0.25 ? 1 : 0;
    },
    // The sphere is not a ring: the dotted ball swells and ripples with the level.
    scatter(i, t, env, out) {
      fibonacci(i, env.count, out);
      rotate(out[0], out[1], out[2], t * 0.5, 0, out);
      const level = voice(env);
      const f =
        0.8 *
        (1 +
          0.1 * level +
          wobble(Math.atan2(out[1], out[0]), t, out[2] * 2.2, depth(level) * 1.2) +
          (think ? 0.05 * Math.sin(out[1] * 5 - t * 4) : 0));
      out[0] *= f;
      out[1] *= f;
      out[2] *= f;
    },
  };
}

/** Listening, as a ring: a few loose loops that drift apart gently with the person's `level`. */
export const listening: Action = ring("listening", 0.45, false);

/** Speaking, as a ring: the loops pull apart and bend deeper with the agent's own `level`. */
export const speaking: Action = ring("speaking", 1, false);

/** Thinking, as a ring: the loops hold round and close, and a bright head runs round each. */
export const thinking: Action = ring("thinking", 0, true);
