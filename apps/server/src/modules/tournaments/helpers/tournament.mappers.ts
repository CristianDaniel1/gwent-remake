import {
  MutatorsSchema,
  TournamentSchema,
  type Tournament,
  type TournamentMatch,
  type TournamentPlayer,
  type TournamentSummary,
} from '@gwent/shared';
import type { TournamentRow } from '../interfaces/tournament.interfaces';

type MatchRow = TournamentRow['matches'][number];

const findPlayer = (players: TournamentPlayer[], id: string | null) =>
  players.find((player) => player.id === id);

const toMatch = (match: MatchRow, players: TournamentPlayer[]): TournamentMatch => {
  const playerA = findPlayer(players, match.playerAId);
  const playerB = findPlayer(players, match.playerBId);
  return {
    id: match.id,
    round: match.round,
    slot: match.slot,
    status: match.status,
    ...(playerA && { playerA }),
    ...(playerB && { playerB }),
    ...(match.winnerId && { winnerId: match.winnerId }),
    ...(match.decidedBy && { decidedBy: match.decidedBy }),
    ...(match.readyAt && { readyAt: match.readyAt.toISOString() }),
    arrived: { a: !!match.arrivedAAt, b: !!match.arrivedBAt },
  };
};

/**
 * Converts a tournament row into the API format, validating the stored rules.
 *
 * @param row - Tournament with players and matches.
 * @returns The tournament as the API returns it.
 */
export const toTournament = (row: TournamentRow): Tournament => {
  const players = row.players.map((player) => ({
    id: player.profileId,
    name: player.profile.name,
  }));
  return TournamentSchema.parse({
    code: row.code,
    name: row.name,
    hostId: row.hostId,
    slots: row.slots,
    mutators: MutatorsSchema.parse(row.mutators),
    cardMode: row.cardMode,
    status: row.status,
    players,
    matches: row.matches.map((match) => toMatch(match, players)),
    ...(row.winnerId && { winnerId: row.winnerId }),
    createdAt: row.createdAt.toISOString(),
  });
};

/**
 * Converts a tournament list row into the API format.
 *
 * @param row - Tournament with its player count.
 * @returns The tournament summary.
 */
export const toTournamentSummary = (row: {
  code: string;
  name: string;
  status: TournamentSummary['status'];
  slots: number;
  createdAt: Date;
  _count: { players: number };
}): TournamentSummary => ({
  code: row.code,
  name: row.name,
  status: row.status,
  slots: row.slots,
  players: row._count.players,
  createdAt: row.createdAt.toISOString(),
});
