#!/usr/bin/env bash
# Packs @oona/aura and exercises the tarball the way a user would: install it into an empty
# project and import every public entry point. Needs `pnpm build` first.
#
# This catches what the test suite cannot see, because the suite runs against `src/`: a
# missing file in `files`, a broken `exports` entry, an entry that needs a DOM to import.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PKG="$ROOT/core"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

if [ ! -f "$PKG/dist/index.js" ]; then
  echo "error: $PKG/dist is missing; run \`pnpm build\` first" >&2
  exit 1
fi

mkdir "$WORK/pack" "$WORK/consumer"
(cd "$PKG" && pnpm pack --pack-destination "$WORK/pack" >/dev/null)
TARBALL="$(ls "$WORK"/pack/*.tgz)"
echo "packed $(basename "$TARBALL") ($(wc -c < "$TARBALL" | tr -d ' ') bytes)"

cd "$WORK/consumer"
printf '{"name":"consumer","private":true,"type":"module"}\n' > package.json
npm install --silent --no-audit --no-fund "$TARBALL"

cat > smoke.mjs <<'JS'
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";

const root = "node_modules/@oona/aura";
const { exports } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

for (const file of ["README.md", "LICENSE", "NOTICE"]) {
  if (!existsSync(join(root, file))) throw new Error(`${file} is not in the tarball`);
}

let count = 0;
for (const [key, target] of Object.entries(exports)) {
  if (typeof target === "string") continue;
  // A pattern such as "./actions/*" stands for every module in its folder.
  const names = key.includes("*")
    ? readdirSync(join(root, dirname(target.import))).filter((f) => f.endsWith(".js")).map((f) => f.slice(0, -3))
    : [""];
  if (names.length === 0) throw new Error(`${key} matches no files`);
  for (const name of names) {
    const entry = `@oona/aura${key.slice(1).replace("*", name)}`;
    if (!existsSync(join(root, target.types.replace("*", name)))) throw new Error(`${entry} has no types`);
    if (Object.keys(await import(entry)).length === 0) throw new Error(`${entry} exports nothing`);
    count += 1;
  }
}
console.log(`ok   imports: ${count} entry points, each with types`);
JS
node smoke.mjs
