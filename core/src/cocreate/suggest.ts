import { calm } from "../presence/play.ts";

/** Options for {@link suggest}. */
export interface SuggestOptions {
  /** What the agent would write next, given what the person has typed. Return `""` for nothing. */
  complete(text: string, signal: AbortSignal): string | Promise<string>;
  /** How long the person must pause before the agent offers anything, in milliseconds. Defaults to `1100`. */
  idle?: number;
  /** Milliseconds per character as the suggestion appears. Defaults to `26`. */
  pace?: number;
  /** A suggestion started to appear: say so in a live region. */
  onOffer?(suggestion: string): void;
  /** The person kept it. It is now their text. */
  onKeep?(suggestion: string): void;
  /** The person dismissed it, or typed over it. */
  onDismiss?(): void;
}

/**
 * You start, the agent finishes: when a person pauses while typing, the agent continues
 * their sentence in text that is visibly not theirs yet. Tab keeps it, Escape dismisses
 * it, and any other key or click removes it and gives the field back untouched.
 *
 * `field` is a `contenteditable` element. The suggestion is one
 * `<span data-aura-suggestion data-owner="agent">` appended to it, not editable and hidden
 * from assistive technology (announce it through `onOffer`). The agent never takes focus
 * and never moves the caret; it offers only while the field is focused. Kept text becomes
 * a plain text node with the caret after it.
 *
 * Returns a function that removes the listeners and any suggestion showing.
 */
export function suggest(field: HTMLElement, options: SuggestOptions): () => void {
  const document = field.ownerDocument;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let typing: ReturnType<typeof setTimeout> | undefined;
  let ghost: HTMLElement | null = null;
  let full = "";
  let request: AbortController | null = null;

  const typed = (): string => (ghost ? (field.textContent ?? "").slice(0, -(ghost.textContent ?? "").length || undefined) : (field.textContent ?? ""));
  const clear = (): boolean => {
    clearTimeout(timer);
    clearTimeout(typing);
    request?.abort();
    request = null;
    const had = ghost !== null;
    ghost?.remove();
    ghost = null;
    return had;
  };
  const offer = async (): Promise<void> => {
    const text = typed();
    if (!text.trim() || document.activeElement !== field) return;
    const mine = (request = new AbortController());
    const suggestion = await options.complete(text, mine.signal);
    if (mine.signal.aborted || !suggestion) return;
    full = suggestion;
    ghost = document.createElement("span");
    ghost.dataset.auraSuggestion = "";
    ghost.dataset.owner = "agent";
    ghost.contentEditable = "false";
    ghost.setAttribute("aria-hidden", "true");
    field.append(ghost);
    options.onOffer?.(full);
    const pace = calm() ? 0 : (options.pace ?? 26);
    const step = (shown: number): void => {
      if (!ghost) return;
      ghost.textContent = pace ? full.slice(0, shown) : full;
      if (pace && shown < full.length) typing = setTimeout(step, pace, shown + 1);
    };
    step(1);
  };
  const wait = (): void => {
    clear();
    timer = setTimeout(offer, options.idle ?? 1100);
  };
  const keep = (): void => {
    clear();
    const node = document.createTextNode(full);
    field.append(node);
    const selection = document.getSelection();
    selection?.collapse(node, full.length);
    options.onKeep?.(full);
  };
  const key = (event: KeyboardEvent): void => {
    if (!ghost) return;
    if (event.key === "Tab" && !event.shiftKey) {
      event.preventDefault();
      keep();
    } else if (event.key === "Escape") {
      event.preventDefault();
      clear();
      options.onDismiss?.();
    }
  };
  // Any other input removes the suggestion before the browser applies the edit.
  const before = (): void => {
    if (clear()) options.onDismiss?.();
  };
  const leave = (): void => void clear();

  field.addEventListener("keydown", key);
  field.addEventListener("beforeinput", before);
  field.addEventListener("pointerdown", before);
  field.addEventListener("input", wait);
  field.addEventListener("blur", leave);
  return () => {
    clear();
    field.removeEventListener("keydown", key);
    field.removeEventListener("beforeinput", before);
    field.removeEventListener("pointerdown", before);
    field.removeEventListener("input", wait);
    field.removeEventListener("blur", leave);
  };
}
