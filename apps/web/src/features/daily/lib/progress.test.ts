import { describe, expect, it } from 'vitest';
import {
  addAttempt,
  addWinDate,
  formatScore,
  sanitizeProgress,
  sanitizeWinDates,
  timeUntilNextChallenge,
  winStreak,
} from './progress';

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

describe('win streak', () => {
  it('counts the days in a row up to today', () => {
    expect(winStreak(['2026-11-15', '2026-11-17', '2026-11-18', '2026-11-19'], '2026-11-19')).toBe(
      3,
    );
  });

  it('keeps the streak of yesterday while today is not won yet', () => {
    expect(winStreak(['2026-11-17', '2026-11-18'], '2026-11-19')).toBe(2);
  });

  it('breaks after a day without a win', () => {
    expect(winStreak(['2026-11-16', '2026-11-17'], '2026-11-19')).toBe(0);
  });

  it('adds each won day once, in order, and drops malformed days', () => {
    expect(addWinDate(['2026-11-18', '2026-11-17'], '2026-11-18')).toEqual([
      '2026-11-17',
      '2026-11-18',
    ]);
    expect(sanitizeWinDates({ winDates: ['2026-11-18', 'ontem', 3, '2026-02-30'] })).toEqual([
      '2026-11-18',
    ]);
    expect(sanitizeWinDates(null)).toEqual([]);
  });
});

describe('timeUntilNextChallenge', () => {
  it('counts down to midnight UTC', () => {
    expect(timeUntilNextChallenge(new Date('2026-11-19T22:58:30Z'))).toBe('01:01:30');
    expect(timeUntilNextChallenge(new Date('2026-11-19T00:00:00Z'))).toBe('24:00:00');
  });
});
