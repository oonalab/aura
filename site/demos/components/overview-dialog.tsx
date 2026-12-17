"use client";

import { Dialog as DialogPrimitive } from "radix-ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

// shadcn's DialogContent after the Aura edit in `ui/dialog.tsx`: the stock zoom and fade are
// replaced by the two pop animations. It grows from the centre out of a blur and leaves fast.
const CONTENT =
  "fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-1/2 gap-4 rounded-lg border bg-background p-6 shadow-lg outline-none sm:max-w-md " +
  "data-[state=open]:animate-aura-pop-in data-[state=closed]:animate-aura-pop-out motion-reduce:animate-none";

export default function OverviewDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="aura-press">Post now</Button>
      </DialogTrigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content className={CONTENT}>
          <DialogHeader>
            <DialogTitle>Post the studio tour?</DialogTitle>
            <DialogDescription>It goes out to Instagram and TikTok now, instead of Thursday at 18:00.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="ghost">Keep Thursday</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button>Post now</Button>
            </DialogClose>
          </DialogFooter>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </Dialog>
  );
}
