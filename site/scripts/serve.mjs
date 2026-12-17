// Serves the static export in dist/ the way GitHub Pages does: directory URLs resolve to
// index.html, missing files get 404.html, and AURA_BASE_PATH (if set) is the mount point.
// Usage: pnpm preview [port]
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../dist", import.meta.url));
const base = process.env.AURA_BASE_PATH ?? "";
const port = Number(process.argv[2] ?? process.env.PORT ?? 4173);
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

function resolve(url) {
  const path = decodeURIComponent(new URL(url, "http://x").pathname);
  if (base && !path.startsWith(base)) return null;
  const file = normalize(join(root, path.slice(base.length)));
  if (!file.startsWith(root)) return null;
  if (existsSync(file) && statSync(file).isDirectory()) return existsSync(join(file, "index.html")) ? join(file, "index.html") : null;
  return existsSync(file) ? file : null;
}

if (!existsSync(root)) {
  console.error("dist/ is missing. Run `pnpm --filter @oona/aura-site build` first.");
  process.exit(1);
}

createServer((req, res) => {
  const file = resolve(req.url ?? "/");
  const status = file ? 200 : 404;
  const served = file ?? join(root, "404.html");
  res.writeHead(status, { "content-type": TYPES[extname(served)] ?? "application/octet-stream" });
  createReadStream(served).pipe(res);
}).listen(port, () => console.log(`Aura docs on http://localhost:${port}${base}/`));
