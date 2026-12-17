// The static search index, written to /search.json at build time. The search dialog fetches
// it on first open, so no page carries it in its bundle.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { hasContent } from "@/lib/content";
import { readHeadings } from "@/lib/headings";
import { contentPath, PAGES } from "@/lib/nav";
import type { SearchEntry } from "@/lib/search-entry";

export const dynamic = "force-static";

export function GET() {
  const entries: SearchEntry[] = PAGES.map((page) => {
    const headings = hasContent(page) ? readHeadings(readFileSync(join(process.cwd(), contentPath(page)), "utf8")) : [];
    return {
      id: page.id,
      title: page.title,
      summary: page.summary,
      chapter: page.chapter.title,
      href: page.href,
      headings: headings.map(({ id, text }) => ({ id, text })),
    };
  });
  return Response.json(entries);
}
