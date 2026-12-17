import { calm } from "../play.ts";
import type { Point } from "../traveller.ts";

/** Options for {@link write}. */
export interface WriteOptions {
  /** Characters per second. Defaults to `48`. */
  speed?: number;
  /** Called after each step with the viewport point just past the last character, so the agent can sit there as the caret. */
  onStep?(caret: Point): void;
  /** Abort to stop mid-word. What is already written stays. */
  signal?: AbortSignal;
}

/**
 * The viewport point just past the last character in an element: where a caret would sit.
 * One range measurement. An element with no text gives the start of its own box.
 */
export function caretPoint(element: Element): Point {
  let last: Node | null = element;
  while (last?.lastChild) last = last.lastChild;
  const length = last?.nodeType === 3 ? (last as Text).length : 0;
  if (length > 0) {
    // A collapsed range has no box in most engines, so measure the last character itself.
    const range = element.ownerDocument.createRange();
    range.setStart(last as Text, length - 1);
    range.setEnd(last as Text, length);
    const rects = range.getClientRects();
    const box = rects[rects.length - 1];
    if (box) return { x: box.right, y: box.top + box.height / 2 };
  }
  const box = element.getBoundingClientRect();
  return { x: box.left, y: box.top + box.height / 2 };
}

/**
 * The agent is the cursor: text arrives in an element a few characters at a time, and
 * `onStep` says where the caret is so the agent can ride it.
 *
 * What it writes is one real text node appended to the element: selectable, searchable and
 * read by a screen reader as ordinary text. Resolves with what was written, which is
 * shorter than `text` if the signal aborted. With reduced motion the whole text is written
 * at once.
 */
export function write(element: Element, text: string, options: WriteOptions = {}): Promise<string> {
  const node = element.ownerDocument.createTextNode("");
  element.append(node);
  const step = (): void => options.onStep?.(caretPoint(element));
  if (calm() || options.signal?.aborted) {
    if (!options.signal?.aborted) node.data = text;
    step();
    return Promise.resolve(node.data);
  }
  const wait = 2000 / (options.speed ?? 48);
  return new Promise((resolve) => {
    let written = 0;
    const next = (): void => {
      if (options.signal?.aborted || written >= text.length) return resolve(node.data);
      written = Math.min(text.length, written + 2);
      node.data = text.slice(0, written);
      step();
      setTimeout(next, wait);
    };
    next();
  });
}
