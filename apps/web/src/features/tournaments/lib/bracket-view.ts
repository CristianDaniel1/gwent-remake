import { TOURNAMENT_NO_SHOW_MS, type Tournament, type TournamentMatch } from '@gwent/shared';

/**
 * Groups the matches of a bracket by round.
 *
 * @param matches - Every match, in any order.
 * @returns One list per round, from the first round to the final, each sorted by slot.
 */
export const roundsOf = (matches: readonly TournamentMatch[]): TournamentMatch[][] => {
  const rounds: TournamentMatch[][] = [];
  for (const match of matches) {
    const round = rounds[match.round - 1] ?? [];
    round.push(match);
    rounds[match.round - 1] = round;
  }
  return rounds.map((round) => [...round].sort((left, right) => left.slot - right.slot));
};

/**
 * Names a round by how far it is from the final.
 *
 * @param round - Round number (1 = first).
 * @param total - Number of rounds.
 * @returns The i18n key of the round name.
 */
export const roundNameKey = (round: number, total: number) => {
  if (round === total) return 'tournaments.final';
  if (round === total - 1) return 'tournaments.semifinal';
  return 'tournaments.round';
};

/**
 * Finds the match an account has to play now.
 *
 * @param tournament - Tournament.
 * @param profileId - Signed-in account.
 * @returns The ready match of the account, if any.
 */
export const readyMatchOf = (tournament: Tournament, profileId?: string) =>
  tournament.matches.find(
    (match) =>
      match.status === 'ready' &&
      !!profileId &&
      (match.playerA?.id === profileId || match.playerB?.id === profileId),
  );

/**
 * Tells whether an account may take its match by walkover: it came to the room, the opponent
 * did not, and the waiting time is over.
 *
 * @param match - Ready match of the account.
 * @param profileId - Signed-in account.
 * @param now - Current time, in epoch milliseconds.
 * @returns Whether the claim is allowed.
 */
export const canClaimWalkover = (match: TournamentMatch, profileId: string, now: number) => {
  if (match.status !== 'ready' || !match.readyAt) return false;
  const isA = match.playerA?.id === profileId;
  const came = isA ? match.arrived.a : match.arrived.b;
  const opponentCame = isA ? match.arrived.b : match.arrived.a;
  return came && !opponentCame && now - Date.parse(match.readyAt) >= TOURNAMENT_NO_SHOW_MS;
};

/**
 * Finds a player's name in a tournament.
 *
 * @param tournament - Tournament.
 * @param id - Profile id.
 * @returns The name, or undefined for an unknown id.
 */
export const playerName = (tournament: Tournament, id?: string) =>
  tournament.players.find((player) => player.id === id)?.name;

/**
 * Lists the players who already lost a match of the bracket.
 *
 * @param matches - Every match of the tournament.
 * @returns The ids of the eliminated players.
 */
export const eliminatedIds = (matches: readonly TournamentMatch[]): Set<string> => {
  const eliminated = new Set<string>();
  for (const match of matches) {
    if (!match.winnerId) continue;
    for (const player of [match.playerA, match.playerB]) {
      if (player && player.id !== match.winnerId) eliminated.add(player.id);
    }
  }
  return eliminated;
};
