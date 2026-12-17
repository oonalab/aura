import createMDX from "@next/mdx";
import { fileURLToPath } from "node:url";
import { CODE_THEMES } from "./lib/mdx/code-theme.mjs";

// Empty for a root deploy; "/orbi" (for example) under a GitHub Pages project sub-path.
const basePath = process.env.AURA_BASE_PATH ?? "";

// Plugins are passed by name or absolute path, with plain-data options, so the config stays
// serialisable: @next/mdx resolves the strings itself under webpack and under Turbopack.
const withMDX = createMDX({
  options: {
    remarkPlugins: ["remark-gfm", fileURLToPath(new URL("./lib/mdx/remark-demos.mjs", import.meta.url))],
    rehypePlugins: [
      "rehype-slug",
      ["rehype-pretty-code", { theme: CODE_THEMES, keepBackground: false, defaultLang: { block: "plaintext" } }],
    ],
  },
});

/** @type {import("next").NextConfig} */
const config = {
  output: "export",
  distDir: "dist",
  trailingSlash: true,
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: { unoptimized: true },
  // MDX must be a page extension even though no route is an .mdx file: Next applies its React
  // server-layer aliases only to these extensions, and without it MDX breaks under `next dev`.
  pageExtensions: ["ts", "tsx", "mdx"],
  reactStrictMode: true,
};

export default withMDX(config);
