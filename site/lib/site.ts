// Site-wide constants. The base path is set at build time from AURA_BASE_PATH.

export const SITE_NAME = "Aura";
export const SITE_DESCRIPTION = "A design system for interfaces where a person and an AI agent share the screen.";

export const REPO_URL = "https://github.com/oona/orbi";
/** Where this site's sources live in the repository. */
export const SITE_SOURCE = `${REPO_URL}/edit/main/packages/aura/site`;

/** "" at the root, "/orbi" under a GitHub Pages project path. Next's <Link> adds it itself. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** A URL for a static file in public/ or a generated file, with the base path. */
export const asset = (path: string) => `${BASE_PATH}${path}`;

/** localStorage key for the theme: "light", "dark", or unset to follow the system. */
export const THEME_KEY = "aura-theme";
