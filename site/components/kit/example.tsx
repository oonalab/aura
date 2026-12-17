import { slug } from "github-slugger";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactNode } from "react";
import { highlight } from "@/lib/highlight";
import { ExampleTabs } from "./example-tabs";
import { Ticks } from "./ticks";

export interface ExampleProps {
  /** One idea, in a few words. Becomes an h3 in "On this page". */
  title: string;
  /** One sentence: what to notice. `backticks` become inline code. */
  description?: string;
  /** `demos/<chapter>/<name>.tsx`. Its default export is the preview; its text is the code shown. */
  demo: string;
  /** Minimum preview height in px. Defaults to 240. */
  minHeight?: number;
  /** Extra classes for the preview panel, e.g. `place-items-stretch` for a full-width demo. */
  previewClassName?: string;
  /** Placed by the MDX plugin from `demo`; do not pass by hand. */
  children?: ReactNode;
}

/**
 * One idea per block: a title, a line, and Preview / Code tabs. The code is the demo file
 * itself, read at build time, so what runs and what is shown cannot drift.
 */
export async function Example({ title, description, demo, minHeight = 240, previewClassName, children }: ExampleProps) {
  const source = await readFile(join(process.cwd(), "demos", `${demo}.tsx`), "utf8");
  const html = await highlight(source);
  return (
    <section className="my-12 flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h3 id={slug(title)} className="scroll-mt-20 text-lg font-semibold tracking-tight">
          {title}
        </h3>
        {description && (
          <p className="text-[15px] leading-relaxed text-muted-foreground">
            <Ticks text={description} />
          </p>
        )}
      </div>
      <ExampleTabs
        preview={children}
        html={html}
        source={source}
        file={`${demo.split("/").pop()}.tsx`}
        minHeight={minHeight}
        previewClassName={previewClassName}
      />
    </section>
  );
}
