// Writes dist/index.html: a static page with the agent's first frame already in the markup.
//
// No framework and no bundler. `still()` runs here, at build time; the page then loads the
// engine as an ES module and swaps the still for a live canvas. On a real site the module
// URL would be a versioned CDN URL; here the engine is copied beside the page.
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { still } from "@oona/aura/agent";
import { thinking } from "@oona/aura/actions/thinking";

const out = fileURLToPath(new URL("./dist", import.meta.url));
const engine = dirname(fileURLToPath(import.meta.resolve("@oona/aura/agent")));
const SIZE = 96;

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(engine, `${out}/lib`, { recursive: true });

writeFileSync(
  `${out}/index.html`,
  `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Aura on a static page</title>
<meta name="color-scheme" content="light dark">
<style>
  body { margin: 0; min-height: 100dvh; display: grid; place-items: center; font: 16px/1.5 system-ui, sans-serif; }
  main { display: flex; align-items: center; gap: 20px; padding: 24px; }
  /* The box is sized in CSS, so nothing shifts when the canvas replaces the still. */
  #agent { display: inline-block; width: ${SIZE}px; height: ${SIZE}px; flex: none; }
  #agent > * { display: block; }
</style>
</head>
<body>
<main>
  <span id="agent" aria-hidden="true">${still(thinking, { size: SIZE })}</span>
  <p>The dots are in the HTML. View source: the agent is an inline SVG until the script below runs, and stays one if it never does.</p>
</main>
<script type="module">
  import { createAgent } from "./lib/agent.js";
  import { thinking } from "./lib/actions/thinking.js";

  const host = document.getElementById("agent");
  const canvas = document.createElement("canvas");
  // The first canvas frame is the same frame as the still, so the swap is invisible.
  const agent = createAgent(canvas, { size: ${SIZE}, actions: [thinking], action: "thinking" });
  host.replaceChildren(canvas);
  agent.refresh();
</script>
</body>
</html>
`,
);
console.log(`Wrote ${out}/index.html`);
