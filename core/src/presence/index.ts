/**
 * Presence: how the agent goes somewhere and how things come out of it.
 *
 * Framework-free and DOM-only. Load it when the agent first needs to move, not before.
 *
 * @module
 */
export { createTraveller, type Point, type Traveller, type TravellerOptions } from "./traveller.ts";
export { grow, pointIn, type GrowOptions } from "./grow.ts";
