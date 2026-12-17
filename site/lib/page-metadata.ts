import type { Metadata } from "next";
import type { FlatPage } from "./nav";

export function pageMetadata(page: FlatPage): Metadata {
  return {
    title: page.id === "introduction" ? { absolute: "Aura: a design system for agentic interfaces" } : page.title,
    description: page.summary,
    openGraph: { title: `${page.title} · Aura`, description: page.summary },
  };
}
