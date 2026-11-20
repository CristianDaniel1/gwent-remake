import { dailyChallenge, dailyScore } from '@gwent/shared';
import { playBotMatch, type BotMatch } from './bot-match';

/** Bot seeds tried to find a daily match with the wanted result. */
const MAX_BOT_SEEDS = 200;

/** A finished daily challenge played by the bot on both sides. */
export interface DailyMatch extends BotMatch {
  score: number;
}

/**
 * Plays the challenge of a day with the bot on both sides until p1 gets the wanted result.
 *
 * @param date - Challenge day (YYYY-MM-DD).
 * @param winner - Wanted winner.
 * @param skipScores - Scores to avoid (to get a different score than an earlier match).
 * @returns The match, its actions and the daily score.
 * @throws Error - When no bot seed gives that result.
 */
export const findDailyMatch = (
  date: string,
  winner: 'p1' | 'p2',
  skipScores: number[] = [],
): DailyMatch => {
  const { seed, decks, mutators } = dailyChallenge(date);
  for (let botSeed = 1; botSeed <= MAX_BOT_SEEDS; botSeed++) {
    const match = playBotMatch(seed, decks, mutators, botSeed);
    const score = dailyScore(match.state);
    if (match.winner === winner && !skipScores.includes(score)) return { ...match, score };
  }
  throw new Error(`No ${winner} win found for the challenge of ${date}`);
};
