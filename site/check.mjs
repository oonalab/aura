// Opens the built site in real browsers and fails on anything a reader would see as broken.
//
//   node check.mjs                  Chromium and Firefox
//   node check.mjs chromium         one engine
//
// Every page loads in five modes (light, dark, reduced motion, forced colours, phone width)
// and must be written, with no console errors, no failed requests, no blank canvas and no
// sideways scroll. Then the shell and the page kit are driven the way a reader would drive
// them. Build the site first: `pnpm build:site`.
import { createReadStream, existsSync, readdirSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import * as playwright from "@playwright/test";

const DIST = join(dirname(fileURLToPath(import.meta.url)), "dist");
const ENGINES = process.argv.slice(2).length ? process.argv.slice(2) : ["chromium", "firefox"];
const WIDE = { width: 1320, height: 900 };
const MODES = [
  ["light", { colorScheme: "light" }],
  ["dark", { colorScheme: "dark" }],
  ["reduced-motion", { colorScheme: "light", reducedMotion: "reduce" }],
  ["forced-colors", { colorScheme: "light", forcedColors: "active" }],
  ["phone", { colorScheme: "light", viewport: { width: 390, height: 800 } }],
];
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".txt": "text/plain", ".md": "text/markdown", ".woff2": "font/woff2" };
// Not pages of the site: build output, the engine, the registry, and TypeDoc's own pages.
const NOT_PAGES = new Set(["_next", "_not-found", "404", "lib", "r"]);

if (!existsSync(join(DIST, "index.html"))) {
  console.error("No built site at site/dist. Run `pnpm build:site` first.");
  process.exit(1);
}
const PAGES = ["/", ...readdirSync(DIST).filter((name) => !NOT_PAGES.has(name) && existsSync(join(DIST, name, "index.html"))).map((name) => `/${name}/`)];

/** Serve `dist` on a free local port, directory URLs resolving to index.html. */
function serve() {
  const server = createServer((req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
    let file = join(DIST, path);
    if (file.startsWith(DIST) && existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
    if (!file.startsWith(DIST) || !existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
    createReadStream(file).pipe(res);
  });
  return new Promise((done) => server.listen(0, "127.0.0.1", () => done(server)));
}

/**
 * In the page: scroll each visible 2D canvas into view (agents draw only while on screen) and
 * report how many drew nothing.
 */
const blankCanvases = async () => {
  let blank = 0;
  for (const canvas of document.querySelectorAll("canvas")) {
    if (!canvas.width || !canvas.getClientRects().length) continue;
    canvas.scrollIntoView({ block: "center" });
    await new Promise((done) => setTimeout(done, 160));
    const context = canvas.getContext("2d");
    if (!context) continue;
    const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let drawn = false;
    for (let i = 3; i < data.length; i += 4) if (data[i] > 8) { drawn = true; break; }
    if (!drawn) blank++;
  }
  return blank;
};

/** Collect what goes wrong on a page while it is open. */
function watch(page) {
  const errors = [];
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  page.on("pageerror", (error) => errors.push(String(error)));
  // A prefetch cancelled by a reload or navigation is not a broken page.
  page.on("requestfailed", (request) => !/ABORTED/.test(request.failure()?.errorText ?? "") && errors.push(`request failed: ${request.url()}`));
  page.on("response", (response) => response.status() >= 400 && errors.push(`${response.status()}: ${response.url()}`));
  return errors;
}

/** Every page in every mode. */
async function checkPages(browser, base, fail) {
  for (const [mode, options] of MODES) {
    const context = await browser.newContext({ viewport: WIDE, ...options });
    for (const path of PAGES) {
      const page = await context.newPage();
      const errors = watch(page);
      await page.goto(base + path);
      await page.waitForTimeout(400);
      if (!(await page.locator("h1").count())) fail(`${mode} ${path}: no heading`);
      if (await page.getByText("This page is being written.").count()) fail(`${mode} ${path}: the page is not written`);
      const blank = await page.evaluate(blankCanvases);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (errors.length) fail(`${mode} ${path}: ${errors[0].slice(0, 160)}`);
      if (blank) fail(`${mode} ${path}: ${blank} canvases drew nothing`);
      if (overflow > 1) fail(`${mode} ${path}: page scrolls sideways by ${overflow}px`);
      await page.close();
    }
    await context.close();
  }
}

/** The shell and the kit, driven as a reader would. */
async function checkShell(browser, base, fail) {
  const context = await browser.newContext({ viewport: WIDE, colorScheme: "light" });
  const page = await context.newPage();
  const errors = watch(page);
  await page.goto(`${base}/agent/`);

  // The springs are the registry's real ones, not a stand-in easing.
  const easing = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--ease-aura-flow"));
  if (!easing.includes("linear(")) fail("springs: --ease-aura-flow is not a linear() easing");

  // An example shows its real source on the Code tab.
  const example = page.locator('[role="tablist"]').filter({ hasText: "Code" }).first();
  await example.getByRole("tab", { name: "Code" }).click();
  if (!(await page.locator('[role="tabpanel"][data-state="active"]').filter({ has: page.locator("pre") }).first().isVisible())) fail("example: the Code tab showed no source");

  // The theme toggle switches and is remembered.
  const dark = () => page.evaluate(() => document.documentElement.classList.contains("dark"));
  const toggle = page.getByRole("button", { name: "Switch between light and dark" });
  await toggle.click();
  if (!(await dark())) fail("theme toggle: did not switch to dark");
  await page.reload();
  if (!(await dark())) fail("theme toggle: the choice was not remembered");
  await page.getByRole("button", { name: "Switch between light and dark" }).click();

  // Search finds a page and goes to it.
  await page.keyboard.press("ControlOrMeta+k");
  await page.keyboard.type("Chat reply");
  await page.waitForTimeout(300);
  await page.keyboard.press("Enter");
  await page.waitForURL("**/chat-reply/", { timeout: 5000 }).catch(() => fail("search: did not navigate to Chat reply"));

  // Every page has its Markdown twin for coding agents.
  for (const path of PAGES) {
    const id = path === "/" ? "introduction" : path.slice(1, -1);
    if (!existsSync(join(DIST, `${id}.md`))) fail(`markdown: ${id}.md is missing`);
  }
  if (!existsSync(join(DIST, "llms.txt"))) fail("markdown: llms.txt is missing");

  if (errors.length) fail(`shell: ${errors[0].slice(0, 160)}`);
  await context.close();
}

const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;
let failed = 0;
for (const engine of ENGINES) {
  const failures = [];
  const browser = await playwright[engine].launch();
  await checkPages(browser, base, (message) => failures.push(message));
  await checkShell(browser, base, (message) => failures.push(message));
  await browser.close();
  failed += failures.length;
  console.log(failures.length ? `${engine}: ${failures.length} problems\n  ${failures.join("\n  ")}` : `${engine}: ${PAGES.length} pages × ${MODES.length} modes, shell and kit, all clean`);
}
server.close();
process.exit(failed ? 1 : 0);
