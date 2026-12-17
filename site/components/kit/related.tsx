import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { findPage } from "@/lib/nav";

/** Link cards to other pages, by nav id. Titles and summaries come from the nav. */
export function Related({ ids }: { ids: string[] }) {
  const pages = ids.map((id) => {
    const page = findPage(id);
    if (!page) throw new Error(`<Related>: no page "${id}" in lib/nav.ts`);
    return page;
  });
  return (
    <div className="my-6 grid gap-3 sm:grid-cols-2">
      {pages.map((page) => (
        <Link key={page.id} href={page.href} className="aura-panel group flex flex-col gap-1.5 px-5 py-4 transition-colors hover:bg-muted/60">
          <span className="aura-label text-[11px]">{page.chapter.title}</span>
          <span className="flex items-center gap-1.5 font-medium">
            {page.title}
            <ArrowRight className="size-3.5 opacity-0 transition-[opacity,translate] duration-(--aura-duration-snap) ease-aura-snap group-hover:translate-x-0.5 group-hover:opacity-100" />
          </span>
          <span className="text-sm leading-snug text-muted-foreground">{page.summary}</span>
        </Link>
      ))}
    </div>
  );
}
