"use client";

// A material is part of the content: no lit edge and no shadow, because it does not float.
export default function SurfacesMaterial() {
  return (
    <figure className="aura-field aura-media relative grid aspect-video w-full max-w-md items-end overflow-hidden rounded-aura-tile p-3" data-field="dusk" data-still>
      <figcaption className="aura-material-thick flex flex-col gap-1 rounded-aura-panel p-3.5">
        <span className="text-sm font-medium">"We shot the whole thing on one phone."</span>
        <span className="aura-num text-xs text-muted-foreground">Founder story · 0:12</span>
      </figcaption>
    </figure>
  );
}
