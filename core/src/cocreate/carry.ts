/** Options for {@link carry}. */
export interface CarryOptions<T extends Element = Element> {
  /** The things the agent can be dropped on. Asked once, when a drag starts. */
  targets?(): T[];
  /** The person picked the agent up. */
  onStart?(): void;
  /** Called on every move with the distance from where the drag began, and the target under the pointer. */
  onMove?(dx: number, dy: number, over: T | null): void;
  /** The person let go. `over` is the target under the pointer, or `null`; `moved` is false for a plain click. */
  onDrop?(over: T | null, moved: boolean): void;
}

/**
 * Let a person pick the agent up and point it at something: drag it onto a number to ask
 * about that number.
 *
 * Pointer events with capture, so it works with a mouse, a finger and a pen, and the drag
 * survives the pointer leaving the element. Give the element `touch-action: none`. Targets
 * are measured once, when the drag starts; the one under the pointer gets
 * `data-aura-over` while it is hovered, so CSS can lift it to say "drop here".
 *
 * `carry` does not move the element: do that in `onMove` (a traveller's `jump`), and send
 * it home in `onDrop` when `over` is `null`. A drag is never the only way: give every
 * target a click and a keyboard path that does the same thing.
 *
 * Returns a function that removes the listener.
 */
export function carry<T extends Element = Element>(element: HTMLElement, options: CarryOptions<T> = {}): () => void {
  const down = (start: PointerEvent): void => {
    if (start.button > 0) return;
    element.setPointerCapture(start.pointerId);
    const targets = options.targets?.() ?? [];
    const boxes = targets.map((target) => target.getBoundingClientRect());
    let over: T | null = null;
    let moved = false;
    const hit = (event: PointerEvent): void => {
      const i = boxes.findIndex((box) => event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom);
      const next = i < 0 ? null : targets[i];
      if (next === over) return;
      over?.removeAttribute("data-aura-over");
      next?.setAttribute("data-aura-over", "");
      over = next;
    };
    const move = (event: PointerEvent): void => {
      const dx = event.clientX - start.clientX;
      const dy = event.clientY - start.clientY;
      if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
      hit(event);
      options.onMove?.(dx, dy, over);
    };
    const up = (): void => {
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerup", up);
      element.removeEventListener("pointercancel", up);
      over?.removeAttribute("data-aura-over");
      options.onDrop?.(over, moved);
    };
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerup", up);
    element.addEventListener("pointercancel", up);
    options.onStart?.();
  };
  element.addEventListener("pointerdown", down);
  return () => element.removeEventListener("pointerdown", down);
}
