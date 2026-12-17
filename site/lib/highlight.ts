// Server-side highlighting for code that is not a Markdown fence (Example source). Same themes
// and output shape as rehype-pretty-code, so one set of classes styles both.
import "server-only";
import { codeToHtml } from "shiki";
import { CODE_THEMES } from "./mdx/code-theme.mjs";

export function highlight(code: string, lang = "tsx"): Promise<string> {
  return codeToHtml(code.replace(/\n$/, ""), {
    lang,
    themes: CODE_THEMES,
    defaultColor: false,
    transformers: [
      {
        pre(node) {
          delete node.properties.style;
          delete node.properties.tabindex;
        },
        line(node) {
          node.properties["data-line"] = "";
        },
      },
    ],
  });
}
