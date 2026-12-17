import type { ComponentProps, ReactNode } from "react";

/** A conversation: messages in a column. */
export function AuraThread({ className, ...props }: ComponentProps<"div">) {
  return <div className={["aura-thread", className].filter(Boolean).join(" ")} {...props} />;
}

export interface AuraMessageProps extends ComponentProps<"div"> {
  /** Who said it. Yours is a bubble; the agent's is plain text beside its mark. */
  from: "you" | "agent";
  /**
   * The agent's mark, for `from="agent"`: usually an `AuraAgent` on the newest reply, and an
   * empty slot of its size on earlier ones. Before the reply has text, show `AuraWork` in
   * its place; once text streams the mark writes, is done for a moment, then rests. No
   * spinner, no typing dots.
   */
  mark?: ReactNode;
}

/**
 * One message. The agent's reply has no bubble: it is the page's own text, so it can hold
 * anything a page can. Only what you said is set apart.
 */
export function AuraMessage({ from, mark, className, children, ...props }: AuraMessageProps) {
  return (
    <div data-from={from} className={["aura-msg", className].filter(Boolean).join(" ")} {...props}>
      {from === "agent" ? (
        <>
          {mark}
          <div data-body="">{children}</div>
        </>
      ) : (
        children
      )}
    </div>
  );
}
