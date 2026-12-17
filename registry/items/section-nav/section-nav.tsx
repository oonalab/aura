"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";

/** One stop in the nav: the id of an element in `children`, and its name. */
export interface AuraSection {
  id: string;
  label: string;
}

export interface AuraSectionNavProps {
  /** The page's sections in document order. Fewer than two shows no nav. */
  sections: readonly AuraSection[];
  /** The sections themselves; each carries its `id`. */
  children: ReactNode;
  /** The nav's name for assistive technology. */
  label?: string;
  /** Pixels of the host's own sticky chrome above the page (a header). The nav sticks under it. */
  top?: number;
  className?: string;
}

export interface SectionScrollSpy {
  /** The section in the upper reading band of the window, or null before the first read. */
  activeId: string | null;
  /** Scrolls to a section (smooth unless reduced motion), marks it and writes its hash. */
  scrollToSection: (id: string) => void;
}

/** A section counts as current once its top passes this far under the host's chrome. */
const READING_LINE = 96;
/** How long a jump holds the mark where it was sent when `scrollend` is missing. */
const JUMP_HOLD_MS = 800;

const join = (...names: Array<string | false | undefined>) => names.filter(Boolean).join(" ");

/**
 * Tracks which section the reader is in while the document scrolls, and jumps to one.
 * Reads positions once per frame on scroll; a jump holds its mark until the scroll ends so
 * the highlight does not step through every section in between.
 */
export function useSectionScrollSpy(ids: readonly string[], top = 0): SectionScrollSpy {
  const [activeId, setActiveId] = useState<string | null>(null);
  const lockRef = useRef(false);
  const key = ids.join(" ");
  const stableIds = useMemo(() => (key ? key.split(" ") : []), [key]);

  useEffect(() => {
    if (stableIds.length === 0) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      if (lockRef.current) return;
      const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      if (atBottom) {
        // A short last section can never reach the reading line.
        setActiveId(stableIds[stableIds.length - 1]);
        return;
      }
      let current = stableIds[0];
      for (const id of stableIds) {
        const sectionTop = document.getElementById(id)?.getBoundingClientRect().top;
        if (sectionTop !== undefined && sectionTop <= top + READING_LINE) current = id;
      }
      setActiveId(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [stableIds, top]);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    lockRef.current = true;
    setActiveId(id);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    // Keep the router's own history state; only the hash changes.
    window.history.replaceState(window.history.state, "", `#${id}`);
    const release = () => {
      lockRef.current = false;
      window.removeEventListener("scrollend", release);
    };
    if ("onscrollend" in window) window.addEventListener("scrollend", release, { once: true });
    window.setTimeout(release, JUMP_HOLD_MS);
  }, []);

  return { activeId, scrollToSection };
}

interface NavLinksProps {
  sections: readonly AuraSection[];
  activeId: string | null;
  onJump: (id: string) => void;
  variant: "rail" | "pills";
}

function NavLinks({ sections, activeId, onJump, variant }: NavLinksProps) {
  const onClick = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    // A modified click opens the link the browser's way.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    onJump(id);
  };
  return sections.map((section) => {
    const active = section.id === activeId;
    return (
      <li key={section.id} className={variant === "pills" ? "shrink-0" : undefined}>
        <a
          href={`#${section.id}`}
          aria-current={active ? "location" : undefined}
          onClick={(event) => onClick(event, section.id)}
          className={
            variant === "rail"
              ? join(
                  "flex min-h-9 items-center rounded-lg px-3 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11",
                  active ? "bg-muted font-medium text-foreground" : "text-muted-foreground hover:text-foreground"
                )
              : "group/pill flex h-11 items-center px-0.5 outline-none pointer-fine:h-9"
          }
        >
          {variant === "rail" ? (
            section.label
          ) : (
            <span
              className={join(
                "whitespace-nowrap rounded-full px-3 py-1.5 text-sm transition-colors group-focus-visible/pill:ring-2 group-focus-visible/pill:ring-ring",
                active ? "bg-background font-medium text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {section.label}
            </span>
          )}
        </a>
      </li>
    );
  });
}

/**
 * A page's section nav around its sections. On a wide container a sticky rail of names sits
 * to the left; on a narrow one it becomes a sticky glass row of jump pills above the
 * content. The switch follows the nav's own container, never the window, so a side panel
 * that narrows the page brings the pills. The current section is marked as the page
 * scrolls, and every element with an `id` inside clears the sticky chrome when the browser
 * scrolls to it, deep links included.
 */
export function AuraSectionNav({ sections, children, label = "Sections", top = 0, className }: AuraSectionNavProps) {
  const ids = useMemo(() => sections.map((section) => section.id), [sections]);
  const { activeId, scrollToSection } = useSectionScrollSpy(ids, top);

  if (sections.length < 2) return <div className={className}>{children}</div>;

  return (
    <div
      className={join("@container/section-nav", className)}
      style={{ "--aura-section-nav-top": `${top}px` } as CSSProperties}
    >
      <div className="grid gap-x-8 @4xl/section-nav:grid-cols-[10rem_minmax(0,1fr)]">
        <nav aria-label={label} className="hidden @4xl/section-nav:block">
          <ul className="sticky top-[calc(var(--aura-section-nav-top)+1rem)] flex flex-col gap-0.5">
            <NavLinks sections={sections} activeId={activeId} onJump={scrollToSection} variant="rail" />
          </ul>
        </nav>
        <div className="flex min-w-0 flex-col gap-4 [&_[id]]:scroll-mt-[calc(var(--aura-section-nav-top)+4rem)] @4xl/section-nav:[&_[id]]:scroll-mt-[calc(var(--aura-section-nav-top)+1rem)]">
          <nav aria-label={label} className="pointer-events-none sticky top-(--aura-section-nav-top) z-30 flex @4xl/section-nav:hidden">
            <ul className="pointer-events-auto flex max-w-full items-center overflow-x-auto rounded-full px-1 shadow-lg aura-glass-thin [scrollbar-width:none]">
              <NavLinks sections={sections} activeId={activeId} onJump={scrollToSection} variant="pills" />
            </ul>
          </nav>
          {children}
        </div>
      </div>
    </div>
  );
}
