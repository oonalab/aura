import type { ComponentProps, ReactNode } from "react";

export interface AuraPromptProps extends ComponentProps<"form"> {
  /** The agent's mark, at the start of the bar: it listens while the person types. */
  mark?: ReactNode;
}

/**
 * The bar a person talks to the agent through: the agent's mark, then your own `input` or
 * `textarea`, then your send button, as children.
 *
 * A form, so Enter submits. It styles a direct child `input` or `textarea` to sit flush in
 * the bar; label it yourself (`aria-label`), since the bar has no visible label. Float it
 * by adding a glass utility.
 */
export function AuraPrompt({ mark, className, children, ...props }: AuraPromptProps) {
  return (
    <form className={["aura-prompt", className].filter(Boolean).join(" ")} {...props}>
      {mark}
      {children}
    </form>
  );
}
