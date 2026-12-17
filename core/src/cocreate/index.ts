/**
 * Co-creation: the interface reacts to the agent, and a person can touch the agent.
 * Components make room as it passes, it can be picked up and pointed at something, a
 * reorder is watched rather than discovered, and a sentence can be started by one and
 * finished by the other.
 *
 * Four independent helpers. Each measures once, then animates only transform or opacity.
 *
 * @module
 */
export { notice, type Notice, type NoticeOptions } from "./notice.ts";
export { carry, type CarryOptions } from "./carry.ts";
export { arrange, type ArrangeOptions } from "./arrange.ts";
export { suggest, type SuggestOptions } from "./suggest.ts";
