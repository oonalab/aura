/** The seven lights, by name. */
export type Light = "cyan" | "blue" | "violet" | "magenta" | "mint" | "amber" | "coral";

/**
 * The mark step of each light: the value a shape takes on a white surface. Used when the
 * `aura/lights` registry item is not installed and no `--aura-*` variable answers.
 */
export const MARKS: Record<Light, string> = {
  cyan: "#09a1b7",
  blue: "#1e94ff",
  violet: "#a278fe",
  magenta: "#f748d1",
  mint: "#04a66d",
  amber: "#bd8a05",
  coral: "#fe5956",
};

/** The warm end of the spectrum, where it has no light of its own. Used by the `glow` paint. */
export const WARM = "#ffc29a";
