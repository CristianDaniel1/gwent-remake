import { describe, expect, it } from 'vitest';
import { SLOTS, UPRIGHT_SLOTS } from '../data/carousel';
import { slideTravel, slotAt } from './carousel';

describe('slotAt', () => {
  it('returns the slot itself at whole offsets and mirrors the left side', () => {
    expect(slotAt(SLOTS, 0)).toEqual(SLOTS[0]);
    expect(slotAt(SLOTS, 1)).toEqual(SLOTS[1]);
    expect(slotAt(SLOTS, -1).x).toBeCloseTo(33.5);
  });

  it('blends the two nearest slots between whole offsets', () => {
    expect(slotAt(SLOTS, 0.5).x).toBeCloseTo(58.25);
    expect(slotAt(SLOTS, -0.5).x).toBeCloseTo(41.75);
  });

  it('keeps slides past the last slot hidden', () => {
    expect(slotAt(SLOTS, 3.5).opacity).toBe(0);
    expect(slotAt(SLOTS, -9).opacity).toBe(0);
  });
});

describe('slideTravel', () => {
  it('matches the gap between the center and the next slide', () => {
    expect(slideTravel(SLOTS, 1000)).toBeCloseTo(165);
    expect(slideTravel(UPRIGHT_SLOTS, 390)).toBeCloseTo(150.8);
  });
});
