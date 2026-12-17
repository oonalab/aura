"use client";

import { useEffect, useState } from "react";
import { CODE_THEMES } from "@/lib/mdx/code-theme.mjs";
import { CodeFrame, PRE_CLASSES } from "./code-frame";

type Highlighter = (code: string) => string;
let loading: Promise<Highlighter> | null = null;

/** Shiki in the browser, loaded on first use: TSX only, the JavaScript regex engine, no WASM. */
function loadHighlighter(): Promise<Highlighter> {
  loading ??= Promise.all([
    import("shiki/core"),
    import("shiki/engine/javascript"),
    import("shiki/dist/langs/tsx.mjs"),
    // Literal paths so the bundle holds these two themes only; keep in step with CODE_THEMES.
    import("shiki/dist/themes/vitesse-light.mjs"),
    import("shiki/dist/themes/vitesse-dark.mjs"),
  ]).then(async ([core, engine, tsx, light, dark]) => {
    const shiki = await core.createHighlighterCore({
      engine: engine.createJavaScriptRegexEngine(),
      langs: [tsx.default],
      themes: [light.default, dark.default],
    });
    return (code) =>
      shiki.codeToHtml(code, {
        lang: "tsx",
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
  });
  return loading;
}

/**
 * A code block whose text changes at runtime (a playground's generated code). Shows the plain
 * text at once and the highlighted version as soon as the highlighter has loaded.
 */
export function LiveCode({ code, title }: { code: string; title?: string }) {
  const [html, setHtml] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    loadHighlighter()
      .then((highlight) => live && setHtml(highlight(code)))
      .catch(() => live && setHtml(null));
    return () => {
      live = false;
    };
  }, [code]);

  return (
    <CodeFrame title={title} text={code} className="my-0">
      {html ? (
        <div className={PRE_CLASSES} dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <pre className={PRE_CLASSES}>
          <code>
            {code.split("\n").map((line, i) => (
              <span key={i} data-line="">
                {line || " "}
              </span>
            ))}
          </code>
        </pre>
      )}
    </CodeFrame>
  );
}
