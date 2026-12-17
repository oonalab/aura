// Runs before `dev` and `build`. Generates everything the site reads from the rest of Aura, so
// nothing is hand-copied and nothing can drift:
//   app/aura.generated.css    the registry's styles as Tailwind v4 CSS
//   lib/aura/*.tsx            the registry's React parts, as `npx shadcn add` would place them
//   lib/props.generated.json  props of every exported component, for <Props of="...">
//   public/r, public/lib               registry JSON, engine ES modules (if built)
//   public/api/reference               TypeDoc (if built); /api/ itself is the API page in the nav
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { copyItems, copyOutput } from "./prepare/copy.mjs";
import { registryToCss } from "./prepare/css.mjs";
import { readProps } from "./prepare/props.mjs";

const site = (rel) => fileURLToPath(new URL(`../${rel}`, import.meta.url));
const aura = (rel) => site(`../${rel}`);

const registry = JSON.parse(readFileSync(aura("registry/registry.json"), "utf8"));
const { css, rules, vars } = registryToCss(registry);
writeFileSync(site("app/aura.generated.css"), css);
console.log(`aura.generated.css: ${registry.items.length} items, ${rules} rules, ${vars} variables`);

const files = copyItems(aura("registry/items"), site("lib/aura"));
console.log(`lib/aura: ${files.join(", ")}`);

const props = readProps(site("tsconfig.json"), site("lib/aura"), files);
writeFileSync(site("lib/props.generated.json"), `${JSON.stringify(props, null, 2)}\n`);
console.log(`props.generated.json: ${Object.keys(props).join(", ")}`);

copyOutput(aura("registry/public/r"), site("public/r"), "registry JSON", "pnpm aura:registry");
copyOutput(aura("core/dist"), site("public/lib"), "engine modules", "pnpm aura:build");
copyOutput(aura("docs/api"), site("public/api/reference"), "API reference", "pnpm --filter @oona/aura docs:api");
