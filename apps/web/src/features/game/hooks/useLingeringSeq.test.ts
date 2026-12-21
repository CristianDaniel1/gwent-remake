import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useLingeringSeq } from './useLingeringSeq';

describe('useLingeringSeq', () => {
  it('keeps the effect after the store drops the animation, until the effect ends', () => {
    const { result, rerender } = renderHook(({ seq }) => useLingeringSeq(seq), {
      initialProps: { seq: undefined as number | undefined },
    });
    expect(result.current.shown).toBeUndefined();

    rerender({ seq: 1 });
    expect(result.current.shown).toBe(1);

    rerender({ seq: undefined });
    expect(result.current.shown).toBe(1);

    act(() => result.current.end());
    expect(result.current.shown).toBeUndefined();
  });

  it('does not replay an ended effect while the store still holds it, but plays the next one', () => {
    const { result, rerender } = renderHook(({ seq }) => useLingeringSeq(seq), {
      initialProps: { seq: 3 as number | undefined },
    });
    act(() => result.current.end());
    rerender({ seq: 3 });
    expect(result.current.shown).toBeUndefined();

    rerender({ seq: 4 });
    expect(result.current.shown).toBe(4);
  });
});
