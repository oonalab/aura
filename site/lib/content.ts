// Loads a page's MDX at build time. Pages in the nav without a file yet still render (the
// title, summary and a "being written" line), so the whole nav works from day one.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ComponentType } from "react";
import { contentPath, type FlatPage } from "./nav";

export interface PageMeta {
  title?: string;
  summary?: string;
}

export interface LoadedPage {
  Content: ComponentType | null;
  meta: PageMeta;
  /** The raw MDX, or null when the page is not written yet. */
  source: string | null;
}

const absolute = (page: FlatPage) => join(process.cwd(), contentPath(page));

export function hasContent(page: FlatPage): boolean {
  return existsSync(absolute(page));
}

export async function loadPage(page: FlatPage): Promise<LoadedPage> {
  if (!hasContent(page)) return { Content: null, meta: {}, source: null };
  // A template path, so webpack bundles every file under content/ and picks one at build time.
  const mod = (await import(`../content/${page.chapter.id}/${page.id}.mdx`)) as { default: ComponentType; metadata?: PageMeta };
  return { Content: mod.default, meta: mod.metadata ?? {}, source: readFileSync(absolute(page), "utf8") };
}
