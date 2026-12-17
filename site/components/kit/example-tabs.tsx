"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { CodeFrame, PRE_CLASSES } from "./code-frame";
import { SegmentedTabs } from "./segmented";

const VIEWS = [
  ["preview", "Preview"],
  ["code", "Code"],
] as const;

/**
 * Preview and Code for one Example. The preview stays mounted while the code is shown, so a
 * demo keeps its state when the reader flips back.
 */
export function ExampleTabs({
  preview,
  html,
  source,
  file,
  minHeight,
  previewClassName,
}: {
  preview: ReactNode;
  html: string;
  source: string;
  file: string;
  minHeight: number;
  previewClassName?: string;
}) {
  const [view, setView] = useState<string>("preview");
  return (
    <Tabs value={view} onValueChange={setView} className="gap-3">
      <SegmentedTabs options={VIEWS} value={view as "preview" | "code"} />
      <TabsContent value="preview" forceMount className="mt-0 data-[state=inactive]:hidden">
        <div
          className={cn("aura-panel relative isolate grid place-items-center overflow-hidden p-6 sm:p-8", previewClassName)}
          style={{ minHeight } as CSSProperties}
        >
          {preview}
        </div>
      </TabsContent>
      <TabsContent value="code" className="mt-0">
        <CodeFrame title={file} text={source} className="my-0">
          <div className={cn(PRE_CLASSES, "max-h-[32rem]")} dangerouslySetInnerHTML={{ __html: html }} />
        </CodeFrame>
      </TabsContent>
    </Tabs>
  );
}
