import { ArrowLeft, ArrowRight, Pencil } from "lucide-react";
import Link from "next/link";
import { contentPath, neighbours, type FlatPage } from "@/lib/nav";
import { SITE_SOURCE } from "@/lib/site";

function PagerLink({ page, dir }: { page: FlatPage; dir: "prev" | "next" }) {
  const next = dir === "next";
  return (
    <Link
      href={page.href}
      rel={dir}
      className={`aura-panel group flex min-h-20 flex-col justify-center gap-1 px-5 py-4 transition-colors hover:bg-muted/60 ${next ? "items-end text-right sm:col-start-2" : ""}`}
    >
      <span className="aura-label flex items-center gap-1.5 text-[11px]">
        {!next && <ArrowLeft className="size-3.5" />}
        {next ? "Next" : "Previous"}
        {next && <ArrowRight className="size-3.5" />}
      </span>
      <span className="font-medium">{page.title}</span>
    </Link>
  );
}

/** Edit this page, then previous and next in the whole reading order. */
export function Pager({ page }: { page: FlatPage }) {
  const { prev, next } = neighbours(page.id);
  return (
    <footer className="mt-20 flex flex-col gap-6">
      <a
        href={`${SITE_SOURCE}/${contentPath(page)}`}
        target="_blank"
        rel="noreferrer"
        className="flex w-fit items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <Pencil className="size-3.5" />
        Edit this page
      </a>
      <nav aria-label="Pages" className="grid gap-3 sm:grid-cols-2">
        {prev && <PagerLink page={prev} dir="prev" />}
        {next && <PagerLink page={next} dir="next" />}
      </nav>
    </footer>
  );
}
