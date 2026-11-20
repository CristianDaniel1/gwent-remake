import {
  allMutatorIds,
  deriveSeed,
  PREMADE_DECKS,
  randomFrom,
  type AiDifficulty,
  type DeckList,
  type GameState,
  type PlayerId,
} from '@gwent/engine';
import { z } from 'zod';

/** Bot difficulty of every daily challenge (the same for everyone). */
export const DAILY_DIFFICULTY: AiDifficulty = 'normal';

/** Base mixed with the date to get the seed of the day. */
export const DAILY_SEED_BASE = 0x6477656e;

const premadeDeck = (index: number): DeckList => {
  const deck = PREMADE_DECKS[index];
  if (!deck) throw new RangeError(`No premade deck at ${index}`);
  return deck;
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const isRealDate = (date: string): boolean =>
  !Number.isNaN(Date.parse(`${date}T00:00:00Z`)) &&
  new Date(`${date}T00:00:00Z`).toISOString().startsWith(date);

/** Day of a challenge, as YYYY-MM-DD in UTC. */
export const DailyDateSchema = z.string().regex(DATE_PATTERN).refine(isRealDate, 'Invalid date');

/** The match everyone plays on a given day. */
export interface DailyChallenge {
  date: string;
  seed: number;
  decks: Record<PlayerId, DeckList>;
  /** Match rules of the day (zero or one mutator). */
  mutators: string[];
  difficulty: AiDifficulty;
}

/**
 * Reads the challenge day of a moment, in UTC.
 *
 * @param now - Moment to read.
 * @returns The day as YYYY-MM-DD.
 */
export const dailyDateOf = (now: Date): string => now.toISOString().slice(0, 10);

/**
 * Shifts a challenge day by a number of days.
 *
 * @param date - Day as YYYY-MM-DD.
 * @param days - Days to add (negative to go back).
 * @returns The shifted day as YYYY-MM-DD.
 */
export const shiftDailyDate = (date: string, days: number): string => {
  const moment = new Date(`${date}T00:00:00Z`);
  moment.setUTCDate(moment.getUTCDate() + days);
  return dailyDateOf(moment);
};

/**
 * Builds the challenge of a day: seed, decks and rules all come from the date, so every player
 * (and the server) gets the same match without asking anyone.
 *
 * @param date - Day as YYYY-MM-DD.
 * @returns The challenge of that day.
 */
export const dailyChallenge = (date: string): DailyChallenge => {
  const seed = deriveSeed(DAILY_SEED_BASE, `daily:${date}`);
  const random = randomFrom({ state: seed });
  const deckCount = PREMADE_DECKS.length;
  const playerIndex = random.int(deckCount);
  const opponentIndex = (playerIndex + 1 + random.int(deckCount - 1)) % deckCount;
  const mutatorIds = [...allMutatorIds()].sort();
  const mutator = random.int(2) ? mutatorIds[random.int(mutatorIds.length)] : undefined;
  return {
    date,
    seed,
    decks: {
      p1: premadeDeck(playerIndex),
      p2: premadeDeck(opponentIndex),
    },
    mutators: mutator ? [mutator] : [],
    difficulty: DAILY_DIFFICULTY,
  };
};

/**
 * Scores a finished daily match: the sum of the round margins of the player (p1).
 *
 * @param state - Final match state.
 * @returns The score, higher is better.
 */
export const dailyScore = (state: GameState): number =>
  state.roundHistory.reduce((total, round) => total + round.scores.p1 - round.scores.p2, 0);
