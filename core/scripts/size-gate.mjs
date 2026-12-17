// Size budgets are a CI gate (see the Performance page, ../../site/content/reference/performance.mdx).
//
// Each public entry is budgeted on what a browser would download for it: the entry file
// plus every chunk it imports, minified the way an application bundler would, then gzipped.
// Budgets are per entry so a heavy subpath cannot hide behind a light one.
import { readFileSync } from "node:fs";
import { posix } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { transformSync } from "esbuild";

const dist = fileURLToPath(new URL("../dist", import.meta.url));
const IMPORT = /from\s*"(\.\.?\/[^"]+\.js)"/g;

/** Every dist file reachable from one entry, the entry included. */
function reachable(entry) {
  const seen = new Set();
  const queue = [entry];
  while (queue.length > 0) {
    const file = queue.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    for (const match of readFileSync(`${dist}/${file}`, "utf8").matchAll(IMPORT)) {
      queue.push(posix.join(posix.dirname(file), match[1]));
    }
  }
  return seen;
}

const shipped = (file) =>
  gzipSync(transformSync(readFileSync(`${dist}/${file}`, "utf8"), { minify: true, format: "esm" }).code).length;
const gzipBytes = (files) => [...files].reduce((sum, file) => sum + shipped(file), 0);

// [entry, budget in bytes (minified and gzipped), base]. An entry with a base is an add-on:
// it is only ever loaded beside that base, so it is budgeted on what it adds to it.
// Add a row with every new subpath.
const AGENT = "agent.js";
const budgets = [
  ["index.js", 1024],
  ["motion.js", 1024],
  [AGENT, 4096],
  // 1600, not 1536: its animation helper is a chunk of its own so presence/moves can share it.
  ["presence.js", 1600],
  ["presence/moves.js", 1792, "presence.js"],
  ["glass.js", 768],
  // Counted whole: about 0.6 KB of it is the spring and animation chunks presence also loads.
  ["cocreate.js", 2304],
  ["paints.js", 1024],
  ["paints/glow.js", 1024],
  ["announce.js", 512],
  ["reflow.js", 1280],
  ["bodies/lines.js", 1536, AGENT],
  ["bodies/dotted-lines.js", 768, AGENT],
  ["actions/thinking.js", 512, AGENT],
  ["actions/searching.js", 512, AGENT],
  ["actions/planning.js", 768, AGENT],
  ["actions/writing.js", 768, AGENT],
  ["actions/done.js", 512, AGENT],
  ["actions/listening.js", 768, AGENT],
  ["actions/speaking.js", 768, AGENT],
  ["actions/recording.js", 768, AGENT],
  ["actions/organizing.js", 768, AGENT],
  ["actions/researching.js", 768, AGENT],
  ["actions/analyzing.js", 768, AGENT],
  ["actions/summarizing.js", 768, AGENT],
  ["actions/editing.js", 768, AGENT],
  ["actions/creating.js", 768, AGENT],
  ["actions/working.js", 1280, AGENT],
  ["actions/connecting.js", 768, AGENT],
  ["actions/waiting.js", 768, AGENT],
  ["actions/stuck.js", 768, AGENT],
  ["actions/ring.js", 1024, AGENT],
];

let failed = false;
for (const [entry, max, base] of budgets) {
  const files = reachable(entry);
  if (base) for (const shared of reachable(base)) files.delete(shared);
  const size = gzipBytes(files);
  const ok = size <= max;
  if (!ok) failed = true;
  const label = base ? `${entry} (added to ${base})` : entry;
  console.log(`${ok ? "ok  " : "FAIL"} ${label.padEnd(44)} ${String(size).padStart(6)} B (budget ${max} B)`);
}
if (failed) {
  console.error("\nA size budget was exceeded. Shrink the entry, or raise its budget in this file and say why in the PR.");
  process.exit(1);
}
