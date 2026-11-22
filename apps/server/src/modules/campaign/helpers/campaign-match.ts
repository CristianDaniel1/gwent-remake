import type { CampaignOpponent } from '@gwent/engine';
import type { CreateMatch } from '@gwent/shared';

const sortedCards = (cards: readonly (readonly [number, number])[]) =>
  [...cards].sort(([left], [right]) => left - right);

/**
 * Tells whether a recorded match was played against the opponent's own deck and rules.
 *
 * @param match - Recorded match (the opponent is p2).
 * @param opponent - Campaign opponent.
 * @returns Whether p2 used the opponent's deck and the match used its rules.
 */
export const matchesCampaignOpponent = (match: CreateMatch, opponent: CampaignOpponent) => {
  const deck = match.decks.p2;
  const sameDeck =
    deck.faction === opponent.deck.faction &&
    deck.leader === opponent.deck.leader &&
    JSON.stringify(sortedCards(deck.cards)) === JSON.stringify(sortedCards(opponent.deck.cards));
  const rules = [...(match.mutators ?? [])].sort();
  return sameDeck && JSON.stringify(rules) === JSON.stringify([...opponent.mutators].sort());
};
