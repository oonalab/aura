/** The two faces of a morphing surface. */
export type MorphFace = "a" | "b";

/** What {@link morph} returns. */
export interface Morph {
  /** The face showing now. */
  readonly face: MorphFace;
  /** Show a face. The surface resizes to it; the other face becomes inert. */
  to(face: MorphFace): void;
  /** Show the other face. */
  toggle(): void;
  /** Measure the showing face again, after its content changed size. */
  refresh(): void;
}

/**
 * One surface that grows into what it opens, instead of a second surface appearing beside
 * it: a button that becomes its menu, a pill that becomes a panel.
 *
 * The element holds two children marked `data-morph="a"` and `data-morph="b"`. `morph`
 * measures the child being shown once, sets the element's width and height to it and sets
 * `data-state`; the `aura-morph` utility animates the size on a spring and cross-fades the
 * children. The hidden child is `inert`, so it cannot be focused or clicked.
 *
 * The first face comes from the element's `data-state`, or `"a"`. A missing child is
 * ignored: the surface keeps its size.
 */
export function morph(element: HTMLElement): Morph {
  let face: MorphFace = element.dataset.state === "b" ? "b" : "a";
  const show = (next: MorphFace): void => {
    face = next;
    for (const child of Array.from(element.children) as HTMLElement[]) {
      const of = child.dataset.morph;
      if (of !== "a" && of !== "b") continue;
      child.inert = of !== next;
      if (of !== next) continue;
      element.style.width = `${child.offsetWidth}px`;
      element.style.height = `${child.offsetHeight}px`;
    }
    element.dataset.state = next;
  };
  show(face);
  return {
    get face() {
      return face;
    },
    to: show,
    toggle: () => show(face === "a" ? "b" : "a"),
    refresh: () => show(face),
  };
}
