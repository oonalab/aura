// Hard gate: every registry item's CSS stays inside a gzip budget.
//
// Each item's `css` and variables are converted to plain CSS (the same converter the docs
// site uses), gzipped, and compared with its budget. A new item needs a row here. The base
// theme has the largest budget because every project installs it; a part is counted on its
// own, because nobody should pay for a part they did not add.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { registryCss } from "./registry-css.mjs";

// Bytes, gzipped. The whole system must also fit in TOTAL.
const BUDGETS = {
  aura: 1536,
  "aura/scroll-edge": 512,
  "aura/glass-touch": 768,
  "aura/glass-morph": 768,
  "aura/surfaces": 1024,
  "aura/type": 512,
  "aura/lights": 1280,
  "aura/beam": 1536,
  "aura/gradients": 768,
  "aura/field": 1024,
  "aura/enter": 768,
  "aura/controls": 1536,
  "aura/cocreate": 512,
  "aura/agent": 128,
  "aura/number": 512,
  "aura/stat": 512,
  "aura/meter": 768,
  "aura/section-nav": 128,
  "aura/page-nav": 128,
  "aura/work": 1536,
  "aura/charts": 1792,
  "aura/chat-parts": 768,
};
const TOTAL = 14 * 1024;

const registry = JSON.parse(readFileSync(fileURLToPath(new URL("../registry/registry.json", import.meta.url)), "utf8"));
const vars = (scheme = {}) => Object.entries(scheme).map(([name, value]) => `--${name}:${value};`).join("");
let total = 0;
let failed = false;
for (const item of registry.items) {
  const css = `${vars(item.cssVars?.theme)}${vars(item.cssVars?.light)}${vars(item.cssVars?.dark)}${registryCss([item])}`;
  const size = item.css || item.cssVars ? gzipSync(css.replace(/\s+/g, " ")).length : 0;
  const budget = BUDGETS[item.name];
  const over = budget === undefined || size > budget;
  failed ||= over;
  total += size;
  console.log(`${over ? "FAIL" : "ok  "} ${item.name.padEnd(20)} ${String(size).padStart(5)} B ${budget === undefined ? "(no budget: add a row)" : `(budget ${budget} B)`}`);
}
const overall = total > TOTAL;
console.log(`${overall ? "FAIL" : "ok  "} ${"everything".padEnd(20)} ${String(total).padStart(5)} B (budget ${TOTAL} B)`);
if (failed || overall) process.exit(1);
