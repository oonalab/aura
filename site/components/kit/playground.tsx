import type { ReactNode } from "react";

/**
 * The Playground block in MDX: `<Playground demo="agent/playground" />`. The demo file builds
 * the stage, the controls and the generated code with `PlaygroundFrame` and the controls in
 * `@/components/kit/playground-frame`.
 */
export function Playground({ children }: { demo?: string; children?: ReactNode }) {
  return <section className="my-10">{children}</section>;
}
