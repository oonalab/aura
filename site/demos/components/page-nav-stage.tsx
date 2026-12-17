"use client";

import { AuraPageNav } from "@/lib/aura/page-nav";

const GROUPS = [
  {
    label: "Plan",
    links: [
      { href: "#idea", label: "Turn an idea into a project", current: true },
      { href: "#plan", label: "Read and change the plan" },
    ],
  },
  { label: "Film", links: [{ href: "#record", label: "Record your shots" }] },
];

/** The chapters of a guide, one page open. */
export default function PageNavStage() {
  return <AuraPageNav groups={GROUPS} label="Make the video" className="w-56" />;
}
