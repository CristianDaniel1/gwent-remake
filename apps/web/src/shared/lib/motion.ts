/**
 * Checks whether the user asked the system to reduce motion.
 *
 * @returns True when motion should be reduced.
 */
export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const bezierAt = (first: number, second: number, step: number) =>
  3 * first * (1 - step) ** 2 * step + 3 * second * (1 - step) * step ** 2 + step ** 3;

/**
 * Finds the share of an eased animation's duration it takes to cover a share of its way.
 *
 * @param ease - Cubic bezier control points of the easing, `[x1, y1, x2, y2]`.
 * @param progress - Share of the way, from 0 to 1.
 * @returns The share of the duration, from 0 to 1.
 */
export const easedTimeAt = (
  ease: readonly [number, number, number, number],
  progress: number,
): number => {
  const [x1, y1, x2, y2] = ease;
  let low = 0;
  let high = 1;
  for (let iteration = 0; iteration < 30; iteration += 1) {
    const middle = (low + high) / 2;
    if (bezierAt(y1, y2, middle) < progress) low = middle;
    else high = middle;
  }
  return bezierAt(x1, x2, (low + high) / 2);
};
