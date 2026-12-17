"use client";

import { Button } from "@/components/ui/button";

// Inside aura-media, shadcn's variables point at white ink, so a stock Button follows.
export default function SurfacesMedia() {
  return (
    <div className="aura-field aura-media relative grid aspect-video w-full max-w-md content-between overflow-hidden rounded-aura-tile p-3" data-field="dawn" data-still>
      <span className="aura-glass-thick justify-self-start rounded-full px-3 py-1 text-xs font-medium shadow-sm">Draft 3</span>
      <div className="flex gap-2">
        <Button size="sm">Keep this cut</Button>
        <Button size="sm" variant="outline">
          Try another
        </Button>
      </div>
    </div>
  );
}
