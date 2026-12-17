/**
 * Glass that answers: a highlight that follows the pointer, and a surface that grows into
 * what it opens. Both pair with utilities from the registry (`aura-light`, `aura-morph`);
 * the static glass utilities need no script at all.
 *
 * @module
 */
export { light, type LightOptions, type LightRoot } from "./light.ts";
export { morph, type Morph, type MorphFace } from "./morph.ts";
