import { calm } from "./play.ts";

/** A point in CSS pixels. */
export interface Point {
  /** Distance from the left edge. */
  x: number;
  /** Distance from the top edge. */
  y: number;
}

/** Options for {@link createTraveller}. */
export interface TravellerOptions {
  /** Spring stiffness. Higher arrives sooner. Defaults to `170`. */
  stiffness?: number;
  /** Spring damping. Higher overshoots less. Defaults to `22`. */
  damping?: number;
  /** Called with the element's centre every frame it moves, so other things can react as it passes. */
  onFrame?(x: number, y: number): void;
}

/** Moves one element on a spring. Create with {@link createTraveller}. */
export interface Traveller {
  /** Where the element's centre is now. */
  readonly position: Point;
  /** True between a `to` or `follow` call and its arrival. */
  readonly moving: boolean;
  /** Put the centre at a point at once, with no motion. */
  jump(x: number, y: number): void;
  /** Travel to a point. Resolves on arrival, or when another call takes over. */
  to(x: number, y: number): Promise<void>;
  /**
   * Travel to a target that may itself be moving (a dot on a map while the camera flies).
   * `target` is asked every frame; return `null` when the target is gone. Resolves once the
   * target has stopped and the element has settled on it, or when another call takes over.
   */
  follow(target: () => Point | null): Promise<void>;
  /** Stop where it is and release the frame loop. */
  stop(): void;
}

/** Frames the target must hold still, with the element on it, before a follow counts as arrived. */
const SETTLE_FRAMES = 4;

/**
 * Carry an element from place to place on a spring.
 *
 * The element is positioned with `translate`, measured once on its first move, and coordinates are the
 * element's centre in its offset parent's box, so give it `position: absolute; left: 0;
 * top: 0`. Only `translate` changes, so travel stays on the compositor. A new `to` or
 * `follow` picks up from wherever the element is, so travel can always be interrupted. When
 * the user prefers reduced motion, every move is a jump.
 *
 * @example
 * ```ts
 * const agent = createTraveller(element);
 * agent.jump(24, 24);
 * await agent.follow(() => map.screenOf(dotId));
 * await agent.to(24, 24);
 * ```
 */
export function createTraveller(element: HTMLElement, options: TravellerOptions = {}): Traveller {
  const stiffness = options.stiffness ?? 170;
  const damping = options.damping ?? 22;
  // Measured on the first move, not here: the element may not be in the page yet.
  let halfW = 0;
  let halfH = 0;
  let x = 0;
  let y = 0;
  let vx = 0;
  let vy = 0;
  let tx = 0;
  let ty = 0;
  let last = 0;
  let frame = 0;
  let still = 0;
  let target: (() => Point | null) | null = null;
  let arrive: (() => void) | null = null;

  const put = (): void => {
    halfW ||= element.offsetWidth / 2;
    halfH ||= element.offsetHeight / 2;
    element.style.translate = `${(x - halfW).toFixed(1)}px ${(y - halfH).toFixed(1)}px`;
    options.onFrame?.(x, y);
  };

  const finish = (): void => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    target = null;
    const done = arrive;
    arrive = null;
    done?.();
  };

  function step(now: number): void {
    frame = 0;
    const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
    last = now;
    let targetMoved = false;
    if (target) {
      const next = target();
      if (!next) {
        finish();
        return;
      }
      targetMoved = Math.abs(next.x - tx) + Math.abs(next.y - ty) > 0.1;
      tx = next.x;
      ty = next.y;
    }
    vx += (stiffness * (tx - x) - damping * vx) * dt;
    vy += (stiffness * (ty - y) - damping * vy) * dt;
    x += vx * dt;
    y += vy * dt;
    const settled = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(vx) + Math.abs(vy) < 0.4;
    still = settled && !targetMoved ? still + 1 : 0;
    if (still >= (target ? SETTLE_FRAMES : 1)) {
      x = tx;
      y = ty;
      vx = vy = 0;
      put();
      finish();
      return;
    }
    put();
    frame = requestAnimationFrame(step);
  }

  function travel(): Promise<void> {
    // Whoever was waiting is released: their move was taken over, not completed.
    const previous = arrive;
    arrive = null;
    previous?.();
    still = 0;
    if (calm() || typeof requestAnimationFrame !== "function") {
      const now = target ? target() : null;
      if (now) {
        tx = now.x;
        ty = now.y;
      }
      x = tx;
      y = ty;
      vx = vy = 0;
      target = null;
      put();
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      arrive = resolve;
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    });
  }

  return {
    get position() {
      return { x, y };
    },
    get moving() {
      return arrive !== null;
    },
    jump(nx, ny) {
      x = tx = nx;
      y = ty = ny;
      vx = vy = 0;
      put();
    },
    to(nx, ny) {
      target = null;
      tx = nx;
      ty = ny;
      return travel();
    },
    follow(next) {
      target = next;
      return travel();
    },
    stop() {
      vx = vy = 0;
      finish();
    },
  };
}
