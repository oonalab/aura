import { Button } from "@/components/ui/button";

// Stock buttons with one Aura class: `aura-press` scales them down while held and lets them
// settle back on the bounce spring.
export default function OverviewButton() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button variant="ghost" className="aura-press">
        Discard
      </Button>
      <Button variant="secondary" className="aura-press">
        Save draft
      </Button>
      <Button className="aura-press">Post now</Button>
    </div>
  );
}
