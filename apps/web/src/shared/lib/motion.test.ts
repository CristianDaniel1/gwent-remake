import { describe, expect, it } from 'vitest';
import { easedTimeAt } from './motion';

describe('easedTimeAt', () => {
  it('matches the time for a linear easing', () => {
    expect(easedTimeAt([0, 0, 1, 1], 0.5)).toBeCloseTo(0.5, 3);
  });

  it('reaches most of the way early for an ease-out curve', () => {
    const time = easedTimeAt([0.25, 0.8, 0.3, 1], 0.95);
    expect(time).toBeGreaterThan(0.5);
    expect(time).toBeLessThan(0.6);
  });

  it('covers the whole way only at the end', () => {
    expect(easedTimeAt([0.25, 0.8, 0.3, 1], 1)).toBeCloseTo(1, 3);
    expect(easedTimeAt([0.25, 0.8, 0.3, 1], 0)).toBeCloseTo(0, 3);
  });
});
