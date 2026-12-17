"use client";

import { Check, Copy } from "lucide-react";
import { useRef, useState } from "react";
import { signalBrand } from "@/lib/brand-signal";
import { cn } from "@/lib/utils";

/**
 * Always visible. Copies `text`, or, without it, the text of the `pre` inside the nearest
 * `[data-code-block]` (how Markdown fences use it: the highlighted DOM is the source).
 */
export function CopyButton({ text, className, label = "Copy code" }: { text?: string; className?: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  const copy = async () => {
    const value = text ?? button.current?.closest("[data-code-block]")?.querySelector("pre")?.innerText ?? "";
    try {
      await navigator.clipboard.writeText(value.replace(/\n$/, ""));
      setCopied(true);
      signalBrand("done", 1800);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked (an insecure origin or a denied permission): leave the text selectable.
    }
  };

  return (
    <button
      ref={button}
      type="button"
      onClick={copy}
      aria-label={copied ? "Copied" : label}
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-background/70 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none [&_svg]:size-3.5",
        className,
      )}
    >
      {copied ? <Check /> : <Copy />}
    </button>
  );
}
