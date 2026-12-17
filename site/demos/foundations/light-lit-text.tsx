"use client";

// The one number the agent is pointing at. Once per surface; every other number stays ink.
export default function LightLitText() {
  return (
    <div className="aura-raised flex w-full max-w-xs flex-col gap-2 p-5">
      <span className="aura-label">Reach against your usual</span>
      <span className="aura-num aura-lit-text text-5xl">4.2×</span>
      <span className="text-sm text-muted-foreground">Founder story, first 48 hours</span>
    </div>
  );
}
