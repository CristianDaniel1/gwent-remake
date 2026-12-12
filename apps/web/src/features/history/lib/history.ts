import { opponentOf } from '@gwent/engine';
import type { MatchSummary } from '@gwent/shared';
import type { HistoryFilter, MatchOutcome, RoundView } from '../interfaces/history';

const roundOutcome = (
  winner: MatchSummary['side'] | null,
  side: MatchSummary['side'],
): MatchOutcome => {
  if (!winner) return 'draw';
  return winner === side ? 'win' : 'loss';
};

/**
 * Turns the rounds of a saved match to the side the profile played.
 *
 * @param match - Saved match.
 * @returns Each round with the profile's score first and who won it.
 */
export const roundsFromSide = (match: MatchSummary): RoundView[] =>
  match.rounds.map((round) => ({
    round: round.round,
    you: round.scores[match.side],
    opponent: round.scores[opponentOf(match.side)],
    outcome: roundOutcome(round.winner, match.side),
  }));

/**
 * Counts the matches each history filter shows.
 *
 * @param matches - Saved matches.
 * @returns How many matches every filter keeps.
 */
export const historyCounts = (matches: readonly MatchSummary[]): Record<HistoryFilter, number> => ({
  all: matches.length,
  win: matches.filter((match) => match.result === 'win').length,
  loss: matches.filter((match) => match.result === 'loss').length,
  draw: matches.filter((match) => match.result === 'draw').length,
});
