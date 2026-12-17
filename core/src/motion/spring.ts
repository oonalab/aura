/** How a spring is described: how long it takes and how much it overshoots. */
export interface SpringOptions {
  /** Perceived duration in seconds: one period of the undamped motion. Defaults to `0.5`. */
  duration?: number;
  /** Overshoot from `0` (none, critically damped) to just under `1`. Defaults to `0.3`. */
  bounce?: number;
}

/** A spring solved into the forms CSS, the Web Animations API and physics loops each need. */
export interface Spring {
  /** A CSS `linear()` easing that traces the spring. Pair it with {@link Spring.duration}. */
  easing: string;
  /** A `cubic-bezier()` approximation for engines without `linear()`. */
  fallback: string;
  /** Milliseconds until the spring is within 0.2% of rest. */
  duration: number;
  /** Stiffness for a mass of 1, for loops that integrate the spring themselves. */
  stiffness: number;
  /** Damping for a mass of 1. */
  damping: number;
  /** Position at `seconds`, from `0` at the start towards `1` at rest. */
  at(seconds: number): number;
}

/**
 * Solve a spring from a duration and a bounce, the way SwiftUI and Motion describe one.
 *
 * Pure maths with no DOM access, so it runs on the server and at build time.
 *
 * @example
 * ```ts
 * const flow = spring({ duration: 0.5, bounce: 0.3 });
 * element.animate(keyframes, { duration: flow.duration, easing: flow.easing });
 * ```
 */
export function spring({ duration = 0.5, bounce = 0.3 }: SpringOptions = {}): Spring {
  const zeta = Math.min(1, Math.max(0.05, 1 - bounce));
  const omega = (2 * Math.PI) / duration;
  const under = zeta < 0.999;
  const omegaD = under ? omega * Math.sqrt(1 - zeta * zeta) : 0;
  const at = (t: number): number =>
    under
      ? 1 - Math.exp(-zeta * omega * t) * (Math.cos(omegaD * t) + ((zeta * omega) / omegaD) * Math.sin(omegaD * t))
      : 1 - Math.exp(-omega * t) * (1 + omega * t);
  const settle = under ? Math.log(500) / (zeta * omega) : 8.5 / omega;
  const steps = Math.max(8, Math.round(settle * 40));
  const points: number[] = [];
  for (let i = 0; i <= steps; i++) {
    points.push(i === 0 ? 0 : i === steps ? 1 : Number(at((settle * i) / steps).toFixed(3)));
  }
  return {
    easing: `linear(${points.join(",")})`,
    fallback: `cubic-bezier(.2,${(1 + bounce * 0.5).toFixed(2)},.3,1)`,
    duration: Math.round(settle * 1000),
    stiffness: Math.round(omega * omega),
    damping: Number((2 * zeta * omega).toFixed(1)),
    at,
  };
}
