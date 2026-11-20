import { describe, expect, it } from 'vitest';
import { addAttempt, formatScore, sanitizeProgress } from './progress';

describe('addAttempt', () => {
  it('starts the day with the first attempt', () => {
    expect(addAttempt(null, '2026-11-19', null)).toEqual({
      date: '2026-11-19',
      attempts: 1,
      bestScore: null,
    });
  });

  it('keeps the best won margin of the day', () => {
    let progress = addAttempt(null, '2026-11-19', 12);
    progress = addAttempt(progress, '2026-11-19', 5);
    progress = addAttempt(progress, '2026-11-19', null);
    expect(progress).toEqual({ date: '2026-11-19', attempts: 3, bestScore: 12 });
  });

  it('starts over on a new day', () => {
    const yesterday = { date: '2026-11-18', attempts: 4, bestScore: 30 };
    expect(addAttempt(yesterday, '2026-11-19', 2)).toEqual({
      date: '2026-11-19',
      attempts: 1,
      bestScore: 2,
    });
  });
});

describe('sanitizeProgress', () => {
  it('reads a saved progress', () => {
    const progress = { date: '2026-11-19', attempts: 2, bestScore: -3 };
    expect(sanitizeProgress({ progress })).toEqual(progress);
  });

  it.each([null, {}, { progress: { date: 'today' } }, { progress: 'x' }])(
    'reads %j as no progress',
    (persisted) => {
      expect(sanitizeProgress(persisted)).toBeNull();
    },
  );

  it('fixes malformed counters', () => {
    const progress = { date: '2026-11-19', attempts: 'many', bestScore: 1.5 };
    expect(sanitizeProgress({ progress })).toEqual({
      date: '2026-11-19',
      attempts: 0,
      bestScore: null,
    });
  });
});

describe('formatScore', () => {
  it.each([
    [12, '+12'],
    [0, '0'],
    [-3, '-3'],
  ])('formats %i as %s', (score, text) => {
    expect(formatScore(score)).toBe(text);
  });
});
