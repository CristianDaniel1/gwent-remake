import type { GameAction, GameState } from '@gwent/engine';

/** How the player did in the challenge of one day, in this browser. */
export interface DailyProgress {
  date: string;
  attempts: number;
  /** Best margin of a won attempt, or null without a win. */
  bestScore: number | null;
}

export interface DailyProgressState {
  progress: DailyProgress | null;
  /** Days with a won challenge in this browser (YYYY-MM-DD), oldest first. */
  winDates: string[];
  /**
   * Records a finished attempt.
   *
   * @param date - Challenge day.
   * @param score - Margin of a win, or null for a loss or draw.
   */
  recordAttempt(date: string, score: number | null): void;
}

/** Attempt at the daily challenge on the board. */
export interface DailyAttempt {
  /** Object that identifies the attempt (a new one for every start). */
  origin: object;
  state: GameState;
  actions: GameAction[];
}

export type DailySubmissionStatus =
  'idle' | 'lost' | 'offline' | 'local' | 'noProfile' | 'saving' | 'saved' | 'error';
