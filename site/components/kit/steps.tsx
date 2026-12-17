import type { ReactNode } from "react";

/** A numbered sequence of <Step>s, for tutorials and a pattern's "Build it". */
export function Steps({ children }: { children: ReactNode }) {
  return <ol className="my-8 flex list-none flex-col gap-10 p-0 [counter-reset:step]">{children}</ol>;
}

/**
 * One step: a short imperative title, then prose and only the code this step adds. The title is
 * not listed in "On this page"; the section heading above the steps is.
 */
export function Step({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <li className="relative pl-11 [counter-increment:step] before:absolute before:top-0 before:left-0 before:flex before:size-7 before:items-center before:justify-center before:rounded-full before:bg-muted before:font-mono before:text-xs before:font-semibold before:content-[counter(step)]">
      <h3 className="pt-0.5 text-base font-semibold tracking-tight">{title}</h3>
      <div className="[&>*:first-child]:mt-2 [&>*:last-child]:mb-0">{children}</div>
    </li>
  );
}
