// Copies what the site serves or imports but does not own: the registry's React parts (as the
// shadcn CLI would place them) and the build outputs of the engine, the registry and TypeDoc.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";

/** Every `registry/items/<item>/*.tsx` into one flat folder, untouched. Returns the file names. */
export function copyItems(itemsDir, to) {
  rmSync(to, { recursive: true, force: true });
  mkdirSync(to, { recursive: true });
  const files = [];
  for (const item of readdirSync(itemsDir)) {
    for (const file of readdirSync(join(itemsDir, item))) {
      if (!file.endsWith(".tsx")) continue;
      if (files.includes(file)) throw new Error(`Two registry items ship ${file}; lib/aura is flat.`);
      cpSync(join(itemsDir, item, file), join(to, file));
      files.push(file);
    }
  }
  return files;
}

/**
 * Copy a build output into `public/` if it exists. A missing one is not fatal (the pages still
 * build) but is named, with the root command that produces it.
 */
export function copyOutput(from, to, what, command) {
  rmSync(to, { recursive: true, force: true });
  if (!existsSync(from)) {
    console.warn(`  skipped ${what}: ${from} is missing. Run \`${command}\` from the repository root.`);
    return false;
  }
  cpSync(from, to, { recursive: true });
  return true;
}
