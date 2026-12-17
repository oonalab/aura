"use client";

import { AuraSectionNav } from "@/lib/aura/section-nav";

const SECTIONS = [
  { id: "demo-videos", label: "Videos", say: "What every new plan starts from." },
  { id: "demo-sources", label: "Sources", say: "What the agent reads to know your brand." },
  { id: "demo-space", label: "Space", say: "People and plan." },
];

/** A settings page in three groups. Narrow the window to see the rail become jump pills. */
export default function SectionNavStage() {
  return (
    <div className="w-full max-w-4xl">
      <AuraSectionNav sections={SECTIONS} label="Settings sections">
        <div className="space-y-8">
          {SECTIONS.map((section) => (
            <section key={section.id} id={section.id} aria-labelledby={`${section.id}-heading`} className="space-y-3">
              <div>
                <h2 id={`${section.id}-heading`} className="text-base font-semibold">
                  {section.label}
                </h2>
                <p className="text-sm text-muted-foreground">{section.say}</p>
              </div>
              <div className="aura-panel h-40" />
            </section>
          ))}
        </div>
      </AuraSectionNav>
    </div>
  );
}
