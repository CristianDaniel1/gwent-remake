import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createDelay, createHold, createSequencer } from './schedulers';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('createSequencer', () => {
  it('plays the steps in order, each for its time, and then finishes', () => {
    const played: string[] = [];
    const sequencer = createSequencer();
    sequencer.play(
      [
        { ms: 100, run: () => played.push('spotlight') },
        { ms: 50, run: () => played.push('burn') },
      ],
      () => played.push('finish'),
    );

    vi.advanceTimersByTime(99);
    expect(played).toEqual(['spotlight']);
    vi.advanceTimersByTime(1);
    expect(played).toEqual(['spotlight', 'burn']);
    expect(sequencer.busy()).toBe(true);
    vi.advanceTimersByTime(50);
    expect(played).toEqual(['spotlight', 'burn', 'finish']);
    expect(sequencer.busy()).toBe(false);
  });

  it('finishes at once without steps', () => {
    const finish = vi.fn();
    createSequencer().play([], finish);
    expect(finish).toHaveBeenCalledOnce();
  });

  it('keeps the tasks that arrive while busy for later, in order', () => {
    const done: string[] = [];
    const sequencer = createSequencer();
    sequencer.play([{ ms: 100, run: () => undefined }], () => done.push('first move'));
    sequencer.enqueue(() => done.push('second move'));
    sequencer.enqueue(() => done.push('third move'));
    expect(done).toEqual([]);

    vi.advanceTimersByTime(100);
    expect(done).toEqual(['first move', 'second move', 'third move']);
  });

  it('drops the steps and the waiting tasks when cancelled', () => {
    const finish = vi.fn();
    const task = vi.fn();
    const sequencer = createSequencer();
    sequencer.play([{ ms: 100, run: () => undefined }], finish);
    sequencer.enqueue(task);
    sequencer.cancel();

    vi.runAllTimers();
    expect(finish).not.toHaveBeenCalled();
    expect(task).not.toHaveBeenCalled();
    expect(sequencer.busy()).toBe(false);
  });
});

describe('createHold', () => {
  it('releases everything together after the latest delay', () => {
    const release = vi.fn();
    const hold = createHold<string>(release);
    hold.add(['round start'], 100);
    vi.advanceTimersByTime(60);
    hold.add(['your turn'], 100);
    vi.advanceTimersByTime(60);
    expect(release).not.toHaveBeenCalled();
    expect(hold.holding()).toBe(true);

    vi.advanceTimersByTime(40);
    expect(release).toHaveBeenCalledExactlyOnceWith(['round start', 'your turn']);
    expect(hold.holding()).toBe(false);
  });

  it('releases nothing when cancelled', () => {
    const release = vi.fn();
    const hold = createHold<string>(release);
    hold.add(['your turn'], 100);
    hold.cancel();
    vi.runAllTimers();
    expect(release).not.toHaveBeenCalled();
  });
});

describe('createDelay', () => {
  it('runs only the last callback scheduled', () => {
    const first = vi.fn();
    const second = vi.fn();
    const delay = createDelay();
    delay.run(first, 100);
    delay.run(second, 100);
    vi.runAllTimers();
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledOnce();
  });
});
