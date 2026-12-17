"use client";

import { CalendarClock } from "lucide-react";
import { Popover } from "radix-ui";
import { Button } from "@/components/ui/button";

// This is what shadcn's PopoverContent becomes once you swap its enter and exit classes in
// `ui/popover.tsx`. Edit the file: passing the pop classes as a className does not work,
// because tailwind-merge keeps the stock `animate-in` beside them and it wins.
export default function ControlsPop() {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button variant="secondary">
          <CalendarClock />
          Thu 18:00
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          sideOffset={6}
          className="z-50 w-64 origin-(--radix-popover-content-transform-origin) rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-hidden data-[state=open]:animate-aura-pop-in data-[state=closed]:animate-aura-pop-out motion-reduce:animate-none"
        >
          <span className="aura-label">Best time to post</span>
          <p className="mt-1.5 text-sm">Thursday at 18:00. Your audience was most active then over the last four weeks.</p>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
