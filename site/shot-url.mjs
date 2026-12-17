// A development helper: screenshot any running page (an example app, say), optionally after
// typing into its first text field and pressing Enter.
//
//   node shot-url.mjs <url> <out.png> [text to send] [wait ms]
import { chromium } from "@playwright/test";

const [url, out, text, wait = "1500"] = process.argv.slice(2);
if (!url || !out) {
  console.error("usage: node shot-url.mjs <url> <out.png> [text to send] [wait ms]");
  process.exit(1);
}
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 900, height: 1000 } })).newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(String(error)));
page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
await page.goto(url, { waitUntil: "networkidle" });
if (text) {
  await page.getByRole("textbox").first().fill(text);
  await page.keyboard.press("Enter");
}
await page.waitForTimeout(Number(wait));
await page.screenshot({ path: out, fullPage: true });
console.log(errors.length ? `errors:\n- ${errors.join("\n- ")}` : "no page errors");
await browser.close();
