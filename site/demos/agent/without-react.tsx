"use client";

import { done } from "@oona/aura/actions/done";
import { searching } from "@oona/aura/actions/searching";
import { createAgent } from "@oona/aura/agent";
import { useEffect, useRef } from "react";

/** The engine on its own: any canvas, any framework or none. Returns a clean-up function. */
function mount(canvas: HTMLCanvasElement) {
  const agent = createAgent(canvas, { size: 96, actions: [searching, done] });
  let found = false;
  const timer = setInterval(() => {
    found = !found;
    agent.set(found ? "done" : "searching");
  }, 2000);
  agent.set("searching");
  return () => {
    clearInterval(timer);
    agent.destroy();
  };
}

// This page is React, so a ref hands the engine its canvas. In plain HTML it would be
// mount(document.querySelector("canvas")).
export default function WithoutReact() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => mount(canvas.current!), []);
  return <canvas ref={canvas} aria-hidden="true" />;
}
