import type { BracketMatch, BracketUpdate, MatchSide } from '../interfaces/tournament.interfaces';

/**
 * Size of the bracket for a number of players: the smallest power of two that fits them, so only
 * the first round has byes.
 *
 * @param players - Players in the tournament (at least 2).
 * @returns The number of places in the first round.
 */
export const bracketSize = (players: number): number => {
  let size = 2;
  while (size < players) size *= 2;
  return size;
};

/**
 * Tells how many rounds a bracket has.
 *
 * @param size - Places in the first round.
 * @returns The number of rounds (the last one is the final).
 */
export const roundCount = (size: number): number => Math.log2(size);

/**
 * Finds where the winner of a match plays next.
 *
 * @param round - Round of the match.
 * @param slot - Position of the match in its round.
 * @returns The round, slot and side of the next match.
 */
export const nextPlace = (round: number, slot: number) => ({
  round: round + 1,
  slot: Math.floor(slot / 2),
  side: (slot % 2 === 0 ? 'A' : 'B') as MatchSide,
});

const sameMatch = (match: BracketMatch, round: number, slot: number) =>
  match.round === round && match.slot === slot;

const emptyMatch = (round: number, slot: number): BracketMatch => ({
  round,
  slot,
  playerAId: null,
  playerBId: null,
  status: 'pending',
  winnerId: null,
  decidedBy: null,
  readyAt: null,
});

/**
 * Decides a ready match: the winner goes to the next match, which becomes ready once it knows
 * both players. Deciding the final crowns the champion.
 *
 * @param matches - Every match of the bracket.
 * @param place - Round and slot of the decided match.
 * @param winnerId - Profile that won.
 * @param decidedBy - How it was decided without a match (a bye or a walkover), if so.
 * @param now - Current time (when the next match becomes ready).
 * @returns The updated bracket.
 * @throws Error when the match is not ready or the winner does not play it.
 */
export const decideMatch = (
  matches: readonly BracketMatch[],
  place: { round: number; slot: number },
  winnerId: string,
  decidedBy: BracketMatch['decidedBy'],
  now: Date,
): BracketUpdate => {
  const decided = matches.find((match) => sameMatch(match, place.round, place.slot));
  if (!decided || decided.status !== 'ready') throw new Error('The match is not ready');
  if (winnerId !== decided.playerAId && winnerId !== decided.playerBId) {
    throw new Error('The winner does not play this match');
  }
  const next = nextPlace(place.round, place.slot);
  const updated = matches.map((match): BracketMatch => {
    if (match === decided) return { ...match, status: 'finished', winnerId, decidedBy };
    if (!sameMatch(match, next.round, next.slot)) return match;
    const filled =
      next.side === 'A' ? { ...match, playerAId: winnerId } : { ...match, playerBId: winnerId };
    if (!filled.playerAId || !filled.playerBId) return filled;
    return { ...filled, status: 'ready', readyAt: now };
  });
  const isFinal = !updated.some((match) => sameMatch(match, next.round, next.slot));
  return isFinal ? { matches: updated, championId: winnerId } : { matches: updated };
};

/**
 * Builds the bracket of a tournament: the players fill the upper side of every first-round match
 * in order, then the lower side; a match without a lower player is a bye.
 *
 * @param playerIds - Players, already shuffled.
 * @param now - Current time (when the first matches become ready).
 * @returns Every match of every round, with the byes already decided.
 */
export const buildBracket = (playerIds: readonly string[], now: Date): BracketUpdate => {
  const size = bracketSize(playerIds.length);
  const firstRound = size / 2;
  let matches: BracketMatch[] = [];
  for (let round = 1; round <= roundCount(size); round++) {
    const slots = size / 2 ** round;
    for (let slot = 0; slot < slots; slot++) matches.push(emptyMatch(round, slot));
  }
  matches = matches.map((match) => {
    if (match.round !== 1) return match;
    const playerAId = playerIds[match.slot] ?? null;
    const playerBId = playerIds[match.slot + firstRound] ?? null;
    return { ...match, playerAId, playerBId, status: 'ready', readyAt: now };
  });
  let update: BracketUpdate = { matches };
  for (const bye of matches.filter((match) => match.round === 1 && !match.playerBId)) {
    if (!bye.playerAId) continue;
    update = decideMatch(update.matches, bye, bye.playerAId, 'bye', now);
  }
  return update;
};
