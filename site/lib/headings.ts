// Headings of an MDX page, read from its source at build time, with the same ids the page
// gets: rehype-slug (github-slugger) for Markdown headings, `slug()` for <Example title>.
import GithubSlugger, { slug } from "github-slugger";

export interface Heading {
  id: string;
  text: string;
  depth: 2 | 3;
}

const plain = (text: string) => text.replace(/`([^`]*)`/g, "$1").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*_]/g, "").trim();

export function readHeadings(source: string): Heading[] {
  const slugger = new GithubSlugger();
  const headings: Heading[] = [];
  let fenced = false;
  for (const line of source.split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    if (fenced) continue;
    const md = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (md) {
      const text = plain(md[2]);
      headings.push({ id: slugger.slug(text), text, depth: md[1].length as 2 | 3 });
      continue;
    }
    const example = /<Example\b[^>]*\btitle="([^"]+)"/.exec(line);
    if (example) headings.push({ id: slug(example[1]), text: example[1], depth: 3 });
  }
  return headings;
}
