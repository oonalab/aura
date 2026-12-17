/** One page in /search.json, with its h2/h3 headings. */
export interface SearchEntry {
  id: string;
  title: string;
  summary: string;
  chapter: string;
  href: string;
  headings: { id: string; text: string }[];
}
