// Turns registry items' `css` into plain CSS for this site, which does not run Tailwind.
// The docs then show the registry's real rules, not a hand-kept copy of them.
//
// Handles what Aura's items use: `@utility` (to a class), nested `&` selectors, at-rules
// holding declarations, `@starting-style`, `@keyframes`, `@property`, `@layer base`, the
// `.dark` variant, and Tailwind's `--theme()` (to this site's own variables).

/** Tailwind theme lookups and host variables, as this site spells them. */
const SITE = [
  ["--theme(--aura-duration-flow inline) --theme(--ease-aura-flow inline)", "var(--spring-flow, 0.5s ease)"],
  ["--theme(--aura-duration-heavy inline) --theme(--ease-aura-heavy inline)", "var(--spring-heavy, 0.7s ease)"],
  ["--theme(--aura-duration-bounce inline) --theme(--ease-aura-bounce inline)", "var(--spring-bounce, 0.6s ease)"],
  ["--theme(--aura-duration-flow inline)", "0.7s"],
  ["--theme(--aura-duration-heavy inline)", "0.8s"],
  ["var(--font-mono, ui-monospace, monospace)", "var(--mono)"],
  ["calc(var(--radius) + 8px)", "18px"],
  ["calc(var(--radius) + 1px)", "11px"],
  ["calc(var(--radius) - 3px)", "7px"],
  ["calc(var(--radius) + 4px)", "14px"],
  ["var(--input)", "var(--border)"],
  ["var(--ring)", "var(--accent)"],
];

const declarations = (block) => Object.entries(block).filter(([, value]) => typeof value !== "object").map(([name, value]) => `${name}: ${value};`).join(" ");

/** Resolve a nested selector against its parent; `.dark` variants become a `.dark` ancestor. */
function nest(parent, selector) {
  return selector
    .split(/,(?![^(]*\))/)
    .map((part) => {
      const one = part.trim();
      const dark = /:where\(\.dark, \.dark \*\)/.test(one);
      const resolved = one.replace(/:where\(\.dark, \.dark \*\)/, "").replaceAll("&", parent);
      return dark ? `.dark ${resolved}` : one.includes("&") ? resolved : `${parent} ${resolved}`;
    })
    .join(", ");
}

function rule(selector, block, out) {
  const own = declarations(block);
  if (own) out.push(`${selector} { ${own} }`);
  for (const [key, value] of Object.entries(block)) {
    if (typeof value !== "object") continue;
    if (key.startsWith("@")) {
      const inner = [];
      rule(selector, value, inner);
      out.push(`${key} { ${inner.join(" ")} }`);
    } else rule(nest(selector, key), value, out);
  }
}

/** Plain CSS for a list of registry items. */
export function registryCss(items) {
  const out = [];
  for (const item of items) {
    const theme = item.cssVars?.theme ?? {};
    const start = out.length;
    out.push(`/* ${item.name} */`);
    for (const [key, value] of Object.entries(item.css ?? {})) {
      if (key.startsWith("@utility ")) rule(`.${key.slice(9).trim()}`, value, out);
      else if (key.startsWith("@keyframes ")) out.push(`${key} { ${Object.entries(value).map(([step, block]) => `${step} { ${declarations(block)} }`).join(" ")} }`);
      else if (key.startsWith("@property ")) out.push(`${key} { ${declarations(value)} }`);
      else if (key === "@layer base") for (const [selector, block] of Object.entries(value)) rule(selector, block, out);
    }
    for (let i = start; i < out.length; i++) {
      for (const [name, value] of Object.entries(theme)) out[i] = out[i].replaceAll(`--theme(--${name} inline)`, value);
      for (const [from, to] of SITE) out[i] = out[i].replaceAll(from, to);
    }
  }
  return `${out.join("\n")}\n`;
}
