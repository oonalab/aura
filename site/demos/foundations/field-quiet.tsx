"use client";

import { Plus } from "lucide-react";
import { AuraAgent } from "@/lib/aura/agent";
import { Button } from "@/components/ui/button";

// An empty state on the quiet wash: the lights at 20% over the page, on your theme's own ink.
export default function FieldQuiet() {
  return (
    <section className="aura-field grid w-full place-items-center rounded-aura-tile px-6 py-14" data-quiet>
      <div className="flex max-w-xs flex-col items-center gap-4 text-center">
        <AuraAgent size={56} />
        <h4 className="text-base font-semibold">No projects yet</h4>
        <p className="text-sm text-muted-foreground">Drop footage or a link and the agent will plan the first cut.</p>
        <Button size="sm">
          <Plus /> New project
        </Button>
      </div>
    </section>
  );
}
