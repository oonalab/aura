"use client";

import { done } from "@oona/aura/actions/done";
import { writing } from "@oona/aura/actions/writing";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AuraAgent } from "@/lib/aura/agent";
import { AuraMessage, AuraThread } from "@/lib/aura/message";
import { AuraWork } from "@/lib/aura/work";

const ACTIONS = [writing, done] as const;
const CAPTIONS = ["The before and after", "One take"];

// The reply ends on something only the person can do. The ask is AuraWork at `waiting` in a
// breathing beam; the mark rests in ink. Posting publishes, so an answer opens a confirm step.
export default function ChatWaiting() {
  const [action, setAction] = useState("writing");
  const [picked, setPicked] = useState<string | null>(null);
  const [posted, setPosted] = useState(false);
  const asking = action === "resting" && !posted;

  useEffect(() => {
    if (action === "resting") return;
    const timer = setTimeout(() => setAction(action === "writing" ? "done" : "resting"), action === "writing" ? 1400 : 1500);
    return () => clearTimeout(timer);
  }, [action]);

  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <AuraThread>
        <AuraMessage from="you">Write me a caption for the studio tour.</AuraMessage>
        <AuraMessage from="agent" mark={<AuraAgent size={24} actions={ACTIONS} action={action} />}>
          {posted ? `Posted with "${picked}".` : "I drafted two captions. Which one should go out?"}
        </AuraMessage>
        {asking && (
          <div data-beam="breathe" data-busy className="aura-beam aura-raised aura-enter p-2">
            <AuraWork work={{ state: "waiting", say: "Pick the caption to post" }} className="w-full">
              {CAPTIONS.map((caption) => (
                <Button key={caption} size="sm" variant="secondary" onClick={() => setPicked(caption)}>
                  {caption}
                </Button>
              ))}
            </AuraWork>
          </div>
        )}
      </AuraThread>
      <Dialog open={picked !== null && !posted} onOpenChange={(open) => !open && setPicked(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Post the studio tour now?</DialogTitle>
            <DialogDescription>It goes out to Instagram with &ldquo;{picked}&rdquo;. You can delete it later, not unpost it.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="ghost">Cancel</Button>
            </DialogClose>
            <Button onClick={() => setPosted(true)}>Post now</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Button variant="ghost" size="sm" className="self-center" onClick={() => {
          setPosted(false);
          setPicked(null);
          setAction("writing");
        }}
      >
        Replay
      </Button>
    </div>
  );
}
