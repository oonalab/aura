// Stands in for `npx shadcn add @oona/aura/<part>`: copies every component in the registry
// into this project at lib/aura/, where the CLI would put it, and writes the registry's
// styles to lib/aura/aura.css. Neither is committed, so the example always runs the current
// parts, and its build type-checks all of them.
//
// A real project gets the styles through Tailwind (the CLI adds them to its stylesheet).
// This example has no Tailwind, so the same rules are converted to plain CSS by the
// converter the docs site uses.
import { cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { registryCss } from "../../site/registry-css.mjs";

const at = (path) => fileURLToPath(new URL(path, import.meta.url));
const from = at("../../registry/items");
const to = at("./lib/aura");
mkdirSync(to, { recursive: true });
for (const item of readdirSync(from)) {
  for (const file of readdirSync(`${from}/${item}`)) {
    if (file.endsWith(".tsx")) cpSync(`${from}/${item}/${file}`, `${to}/${file}`);
  }
}

const USED = ["aura/surfaces", "aura/type", "aura/lights", "aura/enter", "aura/number", "aura/stat", "aura/meter", "aura/charts", "aura/chat-parts", "aura/work"];
const registry = JSON.parse(readFileSync(at("../../registry/registry.json"), "utf8"));
const lights = registry.items.find((item) => item.name === "aura/lights").cssVars;
const vars = (scheme) => Object.entries(scheme).map(([name, value]) => `--${name}: ${value};`).join(" ");
writeFileSync(`${to}/aura.css`, `:root { ${vars(lights.light)} }\n.dark { ${vars(lights.dark)} }\n${registryCss(registry.items.filter((item) => USED.includes(item.name)))}`);
