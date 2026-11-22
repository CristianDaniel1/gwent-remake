import { FACTIONS, type Faction, type MatchFacts } from '@gwent/engine';
import type { PlayerStats } from '@gwent/shared';
import { TOP_CARDS_LIMIT } from '../constants/achievements.constants';

const RESULT_KEYS = { win: 'wins', loss: 'losses', draw: 'draws' } as const;

const average = (total: number, count: number) => (count ? total / count : 0);

const emptyFactions = () =>
  Object.fromEntries(FACTIONS.map((faction) => [faction, { played: 0, wins: 0 }])) as Record<
    Faction,
    { played: number; wins: number }
  >;

const countCards = (matches: readonly MatchFacts[]) => {
  const played = new Map<number, number>();
  for (const match of matches) {
    for (const [cardId, times] of match.cardsPlayed) {
      played.set(cardId, (played.get(cardId) ?? 0) + times);
    }
  }
  return played;
};

const topCards = (played: Map<number, number>): [number, number][] =>
  [...played]
    .sort(([leftId, left], [rightId, right]) => right - left || leftId - rightId)
    .slice(0, TOP_CARDS_LIMIT);

/**
 * Sums up the matches of an account.
 *
 * @param matches - Facts of the matches to count.
 * @returns Results, results by faction, the most played cards and the averages.
 */
export const toPlayerStats = (matches: readonly MatchFacts[]): PlayerStats => {
  const stats: PlayerStats = {
    matches: matches.length,
    wins: 0,
    losses: 0,
    draws: 0,
    factions: emptyFactions(),
    topCards: [],
    averageRounds: 0,
    averageCardsPlayed: 0,
  };
  let rounds = 0;
  for (const match of matches) {
    stats[RESULT_KEYS[match.result]]++;
    const faction = stats.factions[match.faction];
    if (faction) {
      faction.played++;
      if (match.result === 'win') faction.wins++;
    }
    rounds += match.rounds.length;
  }
  const played = countCards(matches);
  const cardsPlayed = [...played.values()].reduce((total, times) => total + times, 0);
  stats.topCards = topCards(played);
  stats.averageRounds = average(rounds, matches.length);
  stats.averageCardsPlayed = average(cardsPlayed, matches.length);
  return stats;
};
