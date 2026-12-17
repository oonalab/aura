"use client";

import { FileText, Hash, Search as SearchIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { SearchEntry } from "@/lib/search-entry";
import { Button } from "@/components/ui/button";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { signalBrand } from "@/lib/brand-signal";
import { asset } from "@/lib/site";

/** ⌘K search over page titles and headings, from the static /search.json. */
export function Search() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);
  const [failed, setFailed] = useState(false);

  const change = useCallback((next: boolean) => {
    setOpen(next);
    signalBrand(next ? "searching" : "resting");
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const typing = event.target instanceof HTMLElement && event.target.closest("input, textarea, [contenteditable]");
      if ((event.key === "k" && (event.metaKey || event.ctrlKey)) || (event.key === "/" && !typing)) {
        event.preventDefault();
        change(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [change]);

  useEffect(() => {
    if (!open || entries) return;
    fetch(asset("/search.json"))
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then(setEntries)
      .catch(() => setFailed(true));
  }, [open, entries]);

  const go = (href: string) => {
    change(false);
    router.push(href);
  };

  return (
    <>
      <Button
        variant="ghost"
        onClick={() => change(true)}
        className="h-9 gap-2 rounded-full bg-muted/70 px-3 text-muted-foreground hover:bg-muted sm:w-56 sm:justify-start"
        aria-label="Search the docs"
      >
        <SearchIcon />
        <span className="hidden text-sm font-normal sm:inline">Search</span>
        <kbd className="ml-auto hidden rounded-md bg-background px-1.5 font-mono text-[11px] text-muted-foreground sm:inline">⌘K</kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={change} title="Search the docs" description="Find a page or a section">
        <CommandInput placeholder="Search pages and sections" />
        <CommandList className="max-h-[min(26rem,60dvh)]">
          <CommandEmpty>{failed ? "The search index could not be loaded." : entries ? "Nothing matches." : "Loading…"}</CommandEmpty>
          {entries && (
            <CommandGroup heading="Pages">
              {entries.map((entry) => (
                <CommandItem key={entry.id} value={`${entry.title} ${entry.chapter} ${entry.summary}`} onSelect={() => go(entry.href)}>
                  <FileText />
                  <span>{entry.title}</span>
                  <span className="ml-auto truncate pl-3 text-xs text-muted-foreground">{entry.chapter}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          {entries && (
            <CommandGroup heading="Sections">
              {entries.flatMap((entry) =>
                entry.headings.map((heading) => (
                  <CommandItem key={`${entry.id}#${heading.id}`} value={`${heading.text} ${entry.title} #${entry.id}-${heading.id}`} onSelect={() => go(`${entry.href}#${heading.id}`)}>
                    <Hash />
                    <span>{heading.text}</span>
                    <span className="ml-auto truncate pl-3 text-xs text-muted-foreground">{entry.title}</span>
                  </CommandItem>
                )),
              )}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
}
