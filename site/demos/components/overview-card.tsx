import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const DRAFTS = [
  ["Studio tour", "0:42"],
  ["Before and after: the kitchen", "0:31"],
  ["Three tools I use every day", "0:58"],
];

// Depth by fill, not by borders. The card becomes a muted panel with no border or shadow; the
// items inside are raised to the page colour. Use `bg-muted`, not `aura-panel`, on a Card:
// tailwind-merge only drops the stock `bg-card` for a class it knows.
export default function OverviewCard() {
  return (
    <div className="w-full max-w-sm rounded-aura-tile bg-background p-4">
      <Card className="gap-4 rounded-aura-panel border-0 bg-muted py-5 shadow-none">
        <CardHeader className="px-5">
          <CardTitle>Drafts</CardTitle>
          <CardDescription>Three cuts ready for you to check.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-1.5 px-3">
          {DRAFTS.map(([title, length]) => (
            <div key={title} className="aura-raised flex items-center justify-between gap-3 px-3 py-2.5 text-sm">
              <span className="truncate">{title}</span>
              <span className="aura-num text-xs font-normal text-muted-foreground">{length}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
