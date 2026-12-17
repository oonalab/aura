/**
 * Ring-shaped versions of `listening`, `speaking` and `thinking`, for voice mode. They carry
 * the same names, so import them in place of the wave-shaped ones and pass them to
 * `createAgent({ actions })`. On the `lines` and `dottedLines` bodies each line is a loose
 * loop; on the sphere the dotted ball swells with `level` instead.
 *
 * @module
 */
export { listening, speaking, thinking } from "../agent/actions/ring.ts";
