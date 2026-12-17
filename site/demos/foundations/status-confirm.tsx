"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AuraWork } from "@/lib/aura/work";

// An answer that publishes opens a confirm step. The row asks; the dialog acts.
export default function StatusConfirm() {
  const [posted, setPosted] = useState(false);

  return (
    <div
      data-beam="breathe"
      data-busy={!posted || undefined}
      className="aura-raised aura-beam flex w-full max-w-md flex-col gap-2 p-3"
    >
      <span className="text-sm font-medium">Launch teaser</span>
      {posted ? (
        <span className="w-fit rounded-md border px-2 py-0.5 text-xs font-medium text-muted-foreground">Posted</span>
      ) : (
        <AuraWork work={{ state: "waiting", say: "The cut is ready. Post it now?" }} className="w-full">
          <Dialog>
            <DialogTrigger asChild>
              <Button size="sm">Post…</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Post Launch teaser now?</DialogTitle>
                <DialogDescription>It goes out to Instagram at once. You can delete it later, not unpost it.</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="ghost">Cancel</Button>
                </DialogClose>
                <Button onClick={() => setPosted(true)}>Post now</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </AuraWork>
      )}
      {posted && (
        <Button variant="ghost" size="sm" className="self-start" onClick={() => setPosted(false)}>
          Replay
        </Button>
      )}
    </div>
  );
}
