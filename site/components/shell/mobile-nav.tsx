"use client";

import { Menu } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { NavList } from "./nav-list";

/** Below the desktop breakpoint the sidebar is a drawer from the left. */
export function MobileNav() {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open the documentation menu">
          <Menu />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[min(20rem,86vw)] gap-0 border-0 p-0">
        <SheetTitle className="sr-only">Documentation</SheetTitle>
        <SheetDescription className="sr-only">Every chapter and page of the Aura docs.</SheetDescription>
        <div className="h-full overflow-y-auto overscroll-contain px-4 pt-16 pb-10">
          <NavList onNavigate={() => setOpen(false)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
