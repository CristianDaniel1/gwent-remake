import {
  applyAction,
  chooseAiAction,
  createGame,
  PLAYER_IDS,
  randomFrom,
  validateDeck,
} from '@gwent/engine';
import { describe, expect, it } from 'vitest';
import {
  dailyChallenge,
  DailyDateSchema,
  dailyDateOf,
  dailyScore,
  shiftDailyDate,
} from './daily-challenge';

const DAYS = Array.from({ length: 60 }, (_, index) => shiftDailyDate('2026-01-01', index));

describe('dailyChallenge', () => {
  it('gives the same challenge for the same day', () => {
    expect(dailyChallenge('2026-11-19')).toEqual(dailyChallenge('2026-11-19'));
  });

  it('changes the seed every day', () => {
    const seeds = new Set(DAYS.map((day) => dailyChallenge(day).seed));
    expect(seeds.size).toBe(DAYS.length);
  });

  it.each(DAYS.slice(0, 10))('builds playable decks of two different lists on %s', (day) => {
    const { decks } = dailyChallenge(day);
    expect(validateDeck(decks.p1)).toEqual([]);
    expect(validateDeck(decks.p2)).toEqual([]);
    expect(decks.p1).not.toBe(decks.p2);
  });

  it('uses at most one known mutator, and sometimes none', () => {
    const mutatorCounts = DAYS.map((day) => dailyChallenge(day).mutators.length);
    expect(Math.max(...mutatorCounts)).toBe(1);
    expect(mutatorCounts).toContain(0);
    expect(mutatorCounts).toContain(1);
  });

  it('plays the normal bot for everyone', () => {
    expect(dailyChallenge('2026-11-19').difficulty).toBe('normal');
  });
});

describe('daily dates', () => {
  it('reads the day in UTC', () => {
    expect(dailyDateOf(new Date('2026-11-19T23:30:00-03:00'))).toBe('2026-11-20');
  });

  it('shifts across months and years', () => {
    expect(shiftDailyDate('2026-12-31', 1)).toBe('2027-01-01');
    expect(shiftDailyDate('2026-03-01', -1)).toBe('2026-02-28');
  });

  it.each(['2026-11-19', '2024-02-29'])('accepts %s', (date) => {
    expect(DailyDateSchema.safeParse(date).success).toBe(true);
  });

  it.each(['2026-13-01', '2026-02-30', '19-11-2026', 'today'])('rejects %s', (date) => {
    expect(DailyDateSchema.safeParse(date).success).toBe(false);
  });
});

describe('dailyScore', () => {
  it('adds the round margins of the player', () => {
    const challenge = dailyChallenge('2026-11-19');
    let { state } = createGame(challenge);
    const random = randomFrom({ state: 1 });
    while (state.phase !== 'gameOver') {
      const action = PLAYER_IDS.map((player) => chooseAiAction(state, player, random)).find(
        Boolean,
      );
      if (!action) throw new Error('nobody can act');
      const result = applyAction(state, action);
      if (!result.ok) throw new Error(result.error.code);
      state = result.state;
    }
    const margins = state.roundHistory.map((round) => round.scores.p1 - round.scores.p2);
    expect(dailyScore(state)).toBe(margins.reduce((total, margin) => total + margin, 0));
  });
});
