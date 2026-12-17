import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { highlight } from "@/lib/highlight";
import { CodeFrame, PRE_CLASSES } from "./code-frame";

/**
 * A demo file's whole source, with no preview: a pattern's "Full code". It is the same file the
 * page's Stage runs, so the code a reader pastes is the code they just used.
 */
export async function Source({ demo, title }: { demo: string; title?: string }) {
  const source = await readFile(join(process.cwd(), "demos", `${demo}.tsx`), "utf8");
  const html = await highlight(source);
  return (
    <CodeFrame title={title ?? `${demo.split("/").pop()}.tsx`} text={source}>
      <div className={`${PRE_CLASSES} max-h-[36rem]`} dangerouslySetInnerHTML={{ __html: html }} />
    </CodeFrame>
  );
}
