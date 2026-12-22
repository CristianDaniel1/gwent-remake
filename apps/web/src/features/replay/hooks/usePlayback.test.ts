import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PLAYBACK_STEP_MS } from '../constants/playback';
import { usePlayback } from './usePlayback';

const LAST_FRAME = 3;

const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('usePlayback', () => {
  it('plays one frame at a time and stops at the end', () => {
    const { result } = renderHook(() => usePlayback(LAST_FRAME));
    act(() => result.current.toggle());
    expect(result.current).toMatchObject({ frame: 0, playing: true });

    for (const frame of [1, 2, 3]) {
      advance(PLAYBACK_STEP_MS);
      expect(result.current.frame).toBe(frame);
    }
    expect(result.current.playing).toBe(false);
  });

  it('starts over when played again from the end', () => {
    const { result } = renderHook(() => usePlayback(LAST_FRAME));
    act(() => result.current.seek(LAST_FRAME));
    act(() => result.current.toggle());
    expect(result.current).toMatchObject({ frame: 0, playing: true });
  });

  it('plays faster at a higher speed', () => {
    const { result } = renderHook(() => usePlayback(LAST_FRAME));
    act(() => result.current.setSpeed(2));
    act(() => result.current.toggle());
    advance(PLAYBACK_STEP_MS / 2);
    expect(result.current.frame).toBe(1);
  });

  it('pauses when seeking and stays inside the replay', () => {
    const { result } = renderHook(() => usePlayback(LAST_FRAME));
    act(() => result.current.toggle());
    act(() => result.current.seek(99));
    expect(result.current).toMatchObject({ frame: LAST_FRAME, playing: false });
    act(() => result.current.seek(-1));
    expect(result.current.frame).toBe(0);
  });
});
