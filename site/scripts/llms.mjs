// Writes the docs as plain Markdown for coding agents, into dist/ after `next build`:
//   <id>.md        one per page; "Copy page for an agent" fetches it
//   llms.txt       the index, by chapter
//   llms-full.txt  every page in one file
//
// The MDX is the source. Kit components become the Markdown a reader would want in their
// place: an install command, a demo's real source, a props table, a list of links.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const at = (rel) => fileURLToPath(new URL(rel, import.meta.url));
const out = at("../dist");
const read = (rel) => readFileSync(at(rel), "utf8");

/** Chapters and pages, read from lib/nav.ts so there is still one source for the structure. */
function nav() {
  const chapters = [];
  for (const line of read("../lib/nav.ts").split("\n")) {
    const chapter = /^\s{4}id: "([^"]+)",\s*$/.exec(line);
    if (chapter) chapters.push({ id: chapter[1], title: "", pages: [] });
    const title = /^\s{4}title: "([^"]+)",\s*$/.exec(line);
    if (title && chapters.length) chapters.at(-1).title = title[1];
    const page = /^\s+(?:guide|part|foundation|pattern|reference)\("([^"]+)",\s*"([^"]+)",\s*"((?:[^"\\]|\\.)*)"\)/.exec(line);
    if (page && chapters.length) chapters.at(-1).pages.push({ id: page[1], title: page[2], summary: page[3].replace(/\\"/g, '"') });
  }
  if (!chapters.length || chapters.some((c) => !c.pages.length)) throw new Error("llms: could not read chapters from lib/nav.ts");
  return chapters;
}

const CHAPTERS = nav();
const TITLES = new Map(CHAPTERS.flatMap((c) => c.pages.map((p) => [p.id, p.title])));
const PROPS = existsSync(at("../lib/props.generated.json")) ? JSON.parse(read("../lib/props.generated.json")) : {};
const FALLBACK = { motion: "Reduced motion", reader: "Screen readers", keyboard: "Keyboard", server: "On the server", transparency: "Reduced transparency", contrast: "Contrast and forced colours" };

const attr = (tag, name) => new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1] ?? new RegExp(`\\b${name}=\\{\`([^\`]*)\`\\}`).exec(tag)?.[1];
const fence = (lang, code) => `\`\`\`${lang}\n${code.trimEnd()}\n\`\`\``;
const cell = (text) => String(text ?? "").replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ");

function demoSource(name) {
  const file = `../demos/${name}.tsx`;
  return name && existsSync(at(file)) ? fence("tsx", read(file)) : "";
}

function propsTable(tag) {
  const part = PROPS[attr(tag, "of")];
  if (!part) return "";
  const rows = part.props.map((p) => `| \`${p.name}\` | \`${cell(p.type)}\` | ${p.default == null ? "" : `\`${cell(p.default)}\``} | ${cell(p.description)} |`);
  return ["| Prop | Type | Default | What it does |", "| --- | --- | --- | --- |", ...rows].join("\n");
}

/** One page's MDX as Markdown. */
function markdown(page, mdx) {
  const body = mdx
    .replace(/^export const metadata = \{[\s\S]*?\n\};?\n/m, "")
    .replace(/<Stage\b[\s\S]*?\/>/g, (tag) => (attr(tag, "caption") ? `_Live demo: ${attr(tag, "caption")}_` : ""))
    .replace(/<Install\b[\s\S]*?\/>/g, (tag) => fence("sh", `npx shadcn@latest add @oona/aura${attr(tag, "item") ? `/${attr(tag, "item")}` : ""}`))
    .replace(/<Example\b[\s\S]*?\/>/g, (tag) => [`### ${attr(tag, "title") ?? "Example"}`, attr(tag, "description") ?? "", demoSource(attr(tag, "demo"))].filter(Boolean).join("\n\n"))
    .replace(/<(?:Source|Playground)\b[\s\S]*?\/>/g, (tag) => demoSource(attr(tag, "demo")))
    .replace(/<Props\b[\s\S]*?\/>/g, propsTable)
    .replace(/<Related\b[\s\S]*?\/>/g, (tag) => (/ids=\{\[([^\]]*)\]\}/.exec(tag)?.[1] ?? "").split(",").map((id) => id.trim().replace(/["']/g, "")).filter((id) => TITLES.has(id)).map((id) => `- [${TITLES.get(id)}](${id}.md)`).join("\n"))
    .replace(/<Fallback\s+for="(\w+)"\s*>([\s\S]*?)<\/Fallback>/g, (_, kind, text) => `- **${FALLBACK[kind] ?? kind}:** ${text.trim().replace(/\s*\n\s*/g, " ")}`)
    .replace(/<Step\s+title="([^"]*)"\s*>/g, (_, title) => `#### ${title}\n`)
    .replace(/^\s*<\/?(?:Fallbacks|Steps|Step)\s*>\s*$/gm, "")
    // Links between pages point at the Markdown files, which sit side by side.
    .replace(/\]\(\/([a-z0-9-]+)\/(#[^)]*)?\)/g, (m, id, hash) => (TITLES.has(id) ? `](${id}.md${hash ?? ""})` : m))
    // Fence meta (title, highlighted lines) is for the site's renderer only.
    .replace(/^```(\w+)[ \t]+\S[^\n]*$/gm, "```$1")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return `# ${page.title}\n\n${page.summary}\n\n${body}\n`;
}

if (!existsSync(out)) {
  console.error("llms: dist/ is missing. Run `next build` first.");
  process.exit(1);
}
mkdirSync(out, { recursive: true });

const written = [];
for (const chapter of CHAPTERS) {
  for (const page of chapter.pages) {
    const file = `../content/${chapter.id}/${page.id}.mdx`;
    if (!existsSync(at(file))) continue;
    page.markdown = markdown(page, read(file));
    writeFileSync(`${out}/${page.id}.md`, page.markdown);
    written.push(page);
  }
}

const index = CHAPTERS.map((c) => `## ${c.title}\n\n${c.pages.filter((p) => p.markdown).map((p) => `- [${p.title}](${p.id}.md): ${p.summary}`).join("\n")}`).join("\n\n");
writeFileSync(
  `${out}/llms.txt`,
  `# Aura\n\n> A design system for interfaces where a person and an AI agent share the screen. A shadcn registry (\`npx shadcn@latest add @oona/aura/agent\`) backed by one dependency-free npm package, \`@oona/aura\`.\n\n${index}\n\n## Optional\n\n- [Full text](llms-full.txt): every page in one file\n- [Registry index](r/registry.json)\n- [API reference](api/reference/index.html)\n`,
);
writeFileSync(`${out}/llms-full.txt`, written.map((p) => p.markdown).join("\n---\n\n"));
console.log(`llms: ${written.length} pages as Markdown, llms.txt, llms-full.txt`);
