/** Options for {@link light}. */
export interface LightOptions {
  /** Which elements catch the light. Defaults to `".aura-light"`, the class the registry item adds. */
  selector?: string;
}

/** Just enough of `document` or an element for {@link light}: something that hears pointer events. */
export type LightRoot = Pick<EventTarget, "addEventListener" | "removeEventListener">;

/**
 * Let glass catch the light: a highlight follows the pointer across anything marked
 * `aura-light`.
 *
 * One passive `pointermove` listener for the whole root, however many elements are marked.
 * It writes `--aura-mx` and `--aura-my` (pixels inside the element) on the nearest marked
 * element under the pointer; the `aura-light` utility draws the highlight there. Nothing is
 * measured until the pointer moves over a marked element, and at most once a frame.
 *
 * Returns a function that removes the listener.
 */
export function light(root: LightRoot, options: LightOptions = {}): () => void {
  const selector = options.selector ?? ".aura-light";
  let frame = 0;
  let last: PointerEvent | null = null;
  const paint = (): void => {
    frame = 0;
    const event = last;
    const target = event && (event.target as Element | null)?.closest?.<HTMLElement>(selector);
    if (!event || !target) return;
    const box = target.getBoundingClientRect();
    target.style.setProperty("--aura-mx", `${(event.clientX - box.left).toFixed(0)}px`);
    target.style.setProperty("--aura-my", `${(event.clientY - box.top).toFixed(0)}px`);
  };
  const move = (event: Event): void => {
    last = event as PointerEvent;
    if (!frame) frame = requestAnimationFrame(paint);
  };
  root.addEventListener("pointermove", move, { passive: true });
  return () => {
    root.removeEventListener("pointermove", move);
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  };
}
