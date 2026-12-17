import type { Light } from "./lights.ts";

/**
 * Which light each built-in action carries: what the agent is telling you, as a colour.
 * `waiting` and `resting` carry none: while the agent waits on you its body stays ink, and the
 * surface that holds the question breathes.
 */
export const MEANING: Record<string, Light> = {
  listening: "cyan",
  speaking: "blue",
  recording: "cyan",
  thinking: "violet",
  planning: "violet",
  organizing: "violet",
  searching: "cyan",
  researching: "cyan",
  analyzing: "blue",
  summarizing: "blue",
  writing: "magenta",
  editing: "magenta",
  creating: "magenta",
  working: "blue",
  connecting: "blue",
  done: "mint",
  stuck: "coral",
};
