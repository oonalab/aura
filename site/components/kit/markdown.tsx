// How plain Markdown looks: headings, prose, lists, tables, inline code and fenced code.
// Mapped onto MDX's elements in mdx-components.tsx, so pages never style text by hand.
import Link from "next/link";
import type { ComponentProps } from "react";
import { asset } from "@/lib/site";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";
import { PRE_CLASSES } from "./code-frame";

type P<T extends keyof React.JSX.IntrinsicElements> = ComponentProps<T>;

export const h2 = ({ className, ...props }: P<"h2">) => (
  <h2 className={cn("mt-16 mb-4 scroll-mt-20 text-2xl font-semibold tracking-tight first:mt-0", className)} {...props} />
);
export const h3 = ({ className, ...props }: P<"h3">) => (
  <h3 className={cn("mt-10 mb-3 scroll-mt-20 text-lg font-semibold tracking-tight", className)} {...props} />
);
export const p = ({ className, ...props }: P<"p">) => <p className={cn("my-4 text-[15px] leading-7 text-foreground/90", className)} {...props} />;
export const strong = (props: P<"strong">) => <strong className="font-semibold text-foreground" {...props} />;
export const ul = (props: P<"ul">) => <ul className="my-4 flex list-disc flex-col gap-2 pl-5 text-[15px] leading-7 marker:text-muted-foreground" {...props} />;
export const ol = (props: P<"ol">) => <ol className="my-4 flex list-decimal flex-col gap-2 pl-5 text-[15px] leading-7 marker:text-muted-foreground" {...props} />;
export const li = (props: P<"li">) => <li className="pl-1 [&>p]:my-0" {...props} />;
export const hr = () => <hr className="my-12 border-border" />;
export const blockquote = (props: P<"blockquote">) => (
  <blockquote className="aura-panel my-6 px-5 py-1 text-[15px] [&>p]:text-muted-foreground" {...props} />
);

export function a({ href = "", className, ...props }: P<"a">) {
  const classes = cn("font-medium underline decoration-foreground/25 underline-offset-[3px] transition-colors hover:decoration-foreground", className);
  // Static files (TypeDoc's pages) are not routes: a Link would try to prefetch them.
  if (href.startsWith("/") && href.endsWith(".html")) return <a href={asset(href)} className={classes} {...props} />;
  if (href.startsWith("/") || href.startsWith("#")) return <Link href={href} className={classes} {...props} />;
  return <a href={href} className={classes} target="_blank" rel="noreferrer" {...props} />;
}

/** Inline code. Code inside a fence carries `data-language` and keeps the fence's styles. */
export function code({ className, ...props }: P<"code"> & { "data-language"?: string }) {
  if (props["data-language"] !== undefined) return <code className={className} {...props} />;
  return <code className={cn("rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.85em]", className)} {...props} />;
}

export const table = (props: P<"table">) => (
  <div className="my-6 overflow-x-auto">
    <table className="w-full border-collapse text-left text-sm" {...props} />
  </div>
);
export const th = (props: P<"th">) => <th className="aura-label border-b border-border py-2.5 pr-4 align-bottom text-[11px] font-medium" {...props} />;
export const td = (props: P<"td">) => <td className="border-b border-border/60 py-3 pr-4 align-top leading-relaxed [&_code]:whitespace-nowrap" {...props} />;

/** A fenced block, as rehype-pretty-code wraps it: a figure with an optional title and a pre. */
export function figure({ className, ...props }: P<"figure"> & { "data-rehype-pretty-code-figure"?: string }) {
  if (props["data-rehype-pretty-code-figure"] === undefined) return <figure className={className} {...props} />;
  return (
    <figure data-code-block="" className="aura-panel relative my-6 overflow-hidden" {...props}>
      {props.children}
      <CopyButton className="absolute top-1 right-1 z-10" />
    </figure>
  );
}
export const figcaption = ({ className, ...props }: P<"figcaption">) => (
  <figcaption className={cn("flex h-10 items-center truncate pr-12 pl-4 font-mono text-xs text-muted-foreground", className)} {...props} />
);
export const pre = ({ className, ...props }: P<"pre">) => (
  <pre className={cn(PRE_CLASSES, "[figcaption+&]:pt-1", className)} {...props} />
);
