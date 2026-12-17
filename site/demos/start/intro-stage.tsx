"use client";

import { useState, type CSSProperties } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import IntroBoard from "./intro-board";
import IntroChat from "./intro-chat";
import IntroDoc from "./intro-doc";

const SURFACES = [
  ["chat", "Chat", "Inbox · Ask Orbi"],
  ["board", "Board", "Content plan · Week 49"],
  ["doc", "Document", "Studio tour · Script"],
] as const;
type Surface = (typeof SURFACES)[number][0];

/** The landing stage: one agent at work in three product surfaces. Only the open one runs. */
export default function IntroStage() {
  const [surface, setSurface] = useState<Surface>("chat");
  const index = SURFACES.findIndex(([id]) => id === surface);
  const seg = { "--aura-seg-n": SURFACES.length, "--aura-seg-i": index } as CSSProperties;

  return (
    <Tabs value={surface} onValueChange={(v) => setSurface(v as Surface)} className="w-full max-w-2xl items-center gap-5">
      <TabsList aria-label="Product surface" className="aura-seg h-9 bg-foreground/[0.06]" style={seg}>
        {SURFACES.map(([id, label]) => (
          <TabsTrigger key={id} value={id} className="px-4 text-[13px]">
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
      {SURFACES.map(([id, , title]) => (
        <TabsContent key={id} value={id} className="mt-0 w-full">
          <section aria-label={title} className="aura-raised flex h-[400px] w-full flex-col overflow-hidden shadow-sm">
            <header className="flex h-10 flex-none items-center gap-2 border-b border-border/70 px-4">
              <span aria-hidden className="flex gap-1.5">
                <span className="size-2 rounded-full bg-foreground/15" />
                <span className="size-2 rounded-full bg-foreground/15" />
                <span className="size-2 rounded-full bg-foreground/15" />
              </span>
              <span className="aura-label ml-2 truncate text-[11px]">{title}</span>
            </header>
            <div className="relative min-h-0 flex-1">
              {id === "chat" && <IntroChat />}
              {id === "board" && <IntroBoard />}
              {id === "doc" && <IntroDoc />}
            </div>
          </section>
        </TabsContent>
      ))}
    </Tabs>
  );
}
