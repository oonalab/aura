"use client";

import Link from "next/link";
import { CHAPTERS } from "@/lib/nav";
import { useCurrentPage } from "@/lib/use-current-page";
import { cn } from "@/lib/utils";

/** The six chapters and their pages. Shared by the desktop sidebar and the phone drawer. */
export function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const current = useCurrentPage();
  return (
    <nav aria-label="Documentation" className="flex flex-col gap-6">
      {CHAPTERS.map((chapter) => (
        <div key={chapter.id} className="flex flex-col gap-1">
          <h2 className="aura-label px-3 pb-1 text-[11px]">{chapter.title}</h2>
          <ul className="flex flex-col">
            {chapter.pages.map((page) => {
              const active = current?.id === page.id;
              return (
                <li key={page.id}>
                  <Link
                    href={page.id === "introduction" ? "/" : `/${page.id}/`}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative flex min-h-9 items-center rounded-lg px-3 text-sm text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground",
                      active && "bg-muted font-medium text-foreground",
                    )}
                  >
                    {active && <span aria-hidden className="absolute top-2.5 bottom-2.5 left-0 w-0.5 rounded-full bg-(--aura-blue-mark)" />}
                    {page.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
