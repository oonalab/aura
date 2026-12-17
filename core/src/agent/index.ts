/**
 * The agent: one body that morphs between actions, drawn on a canvas.
 *
 * Actions and the two line bodies are separate entries (`@oona/aura/actions/thinking`,
 * `@oona/aura/bodies/lines`) so a page ships only what it uses. The `resting` action and the
 * `sphere` body are built in.
 *
 * @module
 */
export { createAgent, type Agent, type AgentOptions, type AgentPaint, type Paint } from "./engine.ts";
export { still, type StillOptions } from "./still.ts";
export { resting } from "./actions/resting.ts";
export { sphere } from "./body/sphere.ts";
export type { Action, ActionEnv } from "./action.ts";
export type { Body, Painter } from "./body.ts";
export type { Band, FrameState } from "./frame.ts";
export type { Dot } from "./math.ts";
