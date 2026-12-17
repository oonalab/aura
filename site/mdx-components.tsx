import type { MDXComponents } from "mdx/types";
import * as kit from "@/components/kit";
import * as markdown from "@/components/kit/markdown";

// Every MDX page gets the Markdown styles and the whole kit without importing anything.
const components: MDXComponents = { ...markdown, ...kit };

export function useMDXComponents(): MDXComponents {
  return components;
}
