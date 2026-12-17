"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface Item {
  id: string;
  text: string;
  depth: number;
}

/**
 * "On this page": every h2 and h3 with an id inside the article, read from the rendered page so
 * headings from Markdown and from kit components (Example titles) are both listed. The entry
 * for the section in view is marked.
 */
export function OnThisPage({ articleId }: { articleId: string }) {
  const [items, setItems] = useState<Item[]>([]);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const root = document.getElementById(articleId);
    if (!root) return;
    const headings = [...root.querySelectorAll<HTMLElement>("h2[id], h3[id]")];
    setItems(headings.map((h) => ({ id: h.id, text: h.textContent ?? "", depth: h.tagName === "H2" ? 2 : 3 })));

    // The current section is the last heading above a line a little below the top bar.
    const update = () => {
      const line = 120;
      let current: string | null = headings[0]?.id ?? null;
      for (const h of headings) {
        if (h.getBoundingClientRect().top <= line) current = h.id;
        else break;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [articleId]);

  if (items.length < 2) return null;
  return (
    <nav aria-label="On this page" className="flex flex-col gap-2">
      <h2 className="aura-label text-[11px]">On this page</h2>
      <ul className="flex flex-col gap-0.5 border-l border-border">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={item.id === active ? "location" : undefined}
              className={cn(
                "-ml-px block border-l border-transparent py-1 text-[13px] leading-snug text-muted-foreground transition-colors hover:text-foreground",
                item.depth === 3 ? "pl-6" : "pl-3",
                item.id === active && "border-(--aura-blue-mark) text-foreground",
              )}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
