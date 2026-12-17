/**
 * The rest of the agent's moves, beside `createTraveller` and `grow`: it writes as the
 * caret, an edge bends to hold it, surfaces go back into it, lists arrive as outlines, and
 * things change hands in view.
 *
 * Each is one function with no shared state. Load this entry when a move is first needed.
 *
 * @module
 */
export { bite, dock, type BiteOptions, type DockOptions, type Side } from "./dock.ts";
export { retreat, type RetreatOptions } from "./retreat.ts";
export { caretPoint, write, type WriteOptions } from "./write.ts";
export { spawn, type SpawnOptions } from "./spawn.ts";
export { handOff, type HandOffOptions } from "./hand-off.ts";
