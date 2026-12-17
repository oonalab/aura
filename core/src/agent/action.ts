import type { Dot } from "./math.ts";

/** What an action can read while it places a dot. */
export interface ActionEnv {
  /** How many dots the body has. */
  readonly count: number;
  /** How many lines the body is made of. */
  readonly lines: number;
  /** Which line this dot belongs to, from `0` to `lines - 1`. */
  readonly line: number;
  /** How far along its line this dot sits, from 0 to 1. */
  readonly along: number;
  /** Input level from 0 to 1, for actions that react to a voice or a stream. */
  readonly level: number;
}

/**
 * One thing the agent can be doing. An action is a pure function of time: it says where
 * each dot of the body is at `time`, and the engine morphs between two of them.
 *
 * Write your own by implementing {@link Action.place}; pass it to `createAgent` beside the
 * built-in ones.
 */
export interface Action {
  /** The name `Agent.set` looks it up by. */
  readonly name: string;
  /**
   * Place a dot at `time` (seconds) from its line and position along it (`env.line`,
   * `env.along`). Write `x, y, z` into `out[0..2]`; `out[3]` is alpha (preset to 1) and
   * `out[4]` marks the dot as active (preset to 0). Every body can draw this form.
   */
  place(index: number, time: number, env: ActionEnv, out: Dot): void;
  /**
   * Optional second form for bodies made of free dots (the sphere): place dot `index` of
   * `env.count` without reference to lines. Used instead of `place` when present.
   */
  scatter?(index: number, time: number, env: ActionEnv, out: Dot): void;
}
