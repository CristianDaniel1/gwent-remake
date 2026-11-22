import { Injectable } from '@nestjs/common';
import type { CardMode } from '@gwent/shared';
import { PrismaService } from '../../prisma/prisma.service';
import { TOURNAMENT_SELECT } from './constants/tournaments.constants';
import type { Prisma, TournamentStatus } from '../../generated/prisma/client';
import type {
  BracketMatch,
  BracketUpdate,
  MatchSide,
  StartOutcome,
} from './interfaces/tournament.interfaces';

/** A new tournament, with its host as the first player. */
interface NewTournament {
  code: string;
  name: string;
  hostId: string;
  slots: number;
  mutators: string[];
  cardMode: CardMode;
}

const toMatchColumns = (match: BracketMatch) => ({
  playerAId: match.playerAId,
  playerBId: match.playerBId,
  status: match.status,
  winnerId: match.winnerId,
  decidedBy: match.decidedBy,
  readyAt: match.readyAt,
});

/**
 * Locks a tournament row until the transaction ends, so changes to it run one at a time.
 *
 * @param transaction - Open transaction.
 * @param tournamentId - Tournament id.
 * @returns The tournament status, or undefined when it does not exist.
 */
const lockTournament = async (
  transaction: Prisma.TransactionClient,
  tournamentId: string,
): Promise<TournamentStatus | undefined> => {
  const rows = await transaction.$queryRaw<{ status: TournamentStatus }[]>`
    SELECT "status" FROM "Tournament" WHERE "id" = ${tournamentId}::uuid FOR UPDATE`;
  return rows[0]?.status;
};

/** Database access for tournaments, their players and their bracket. */
@Injectable()
export class TournamentsRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Creates a tournament and adds the host as its first player.
   *
   * @param tournament - Code, name, host, places and rules.
   * @returns The tournament with players and matches.
   */
  create({ hostId, ...tournament }: NewTournament) {
    return this.prisma.tournament.create({
      data: { ...tournament, hostId, players: { create: { profileId: hostId } } },
      select: TOURNAMENT_SELECT,
    });
  }

  findByCode(code: string) {
    return this.prisma.tournament.findUnique({ where: { code }, select: TOURNAMENT_SELECT });
  }

  /**
   * Finds the tournament a match belongs to.
   *
   * @param matchId - Tournament match id.
   * @returns The tournament with players and matches, or null.
   */
  findByMatch(matchId: string) {
    return this.prisma.tournament.findFirst({
      where: { matches: { some: { id: matchId } } },
      select: TOURNAMENT_SELECT,
    });
  }

  /**
   * Lists the latest tournaments an account takes part in.
   *
   * @param profileId - Account id.
   * @param take - Maximum number of tournaments.
   * @returns The tournaments, newest first, with their player count.
   */
  listByPlayer(profileId: string, take: number) {
    return this.prisma.tournament.findMany({
      where: { players: { some: { profileId } } },
      orderBy: { createdAt: 'desc' },
      take,
      select: {
        code: true,
        name: true,
        status: true,
        slots: true,
        createdAt: true,
        _count: { select: { players: true } },
      },
    });
  }

  /**
   * Adds a player to an open tournament that still has a free place. The tournament is locked
   * while the places are counted, so two players cannot take the last place together.
   *
   * @param tournamentId - Tournament id.
   * @param profileId - Account joining.
   * @param slots - Most players allowed.
   * @returns Whether the player was added.
   */
  addPlayer(tournamentId: string, profileId: string, slots: number): Promise<boolean> {
    return this.prisma.$transaction(async (transaction) => {
      const status = await lockTournament(transaction, tournamentId);
      const players = await transaction.tournamentPlayer.count({ where: { tournamentId } });
      if (status !== 'open' || players >= slots) return false;
      const added = await transaction.tournamentPlayer.createMany({
        data: [{ tournamentId, profileId }],
        skipDuplicates: true,
      });
      return added.count > 0;
    });
  }

  /**
   * Removes a player from an open tournament.
   *
   * @param tournamentId - Tournament id.
   * @param profileId - Account leaving.
   * @returns Whether the player was removed.
   */
  async removePlayer(tournamentId: string, profileId: string): Promise<boolean> {
    const removed = await this.prisma.tournamentPlayer.deleteMany({
      where: { tournamentId, profileId, tournament: { status: 'open' } },
    });
    return removed.count > 0;
  }

  /**
   * Starts a tournament: with the tournament locked, reads its players, builds the bracket from
   * them and saves it, so nobody joins or leaves between the draw and the start.
   *
   * @param tournamentId - Tournament id.
   * @param build - Builds the bracket from the player ids (in the order they joined).
   * @param minPlayers - Fewest players needed.
   * @returns What happened: started, not open any more, or too few players.
   */
  start(
    tournamentId: string,
    build: (playerIds: string[]) => BracketUpdate,
    minPlayers: number,
  ): Promise<StartOutcome> {
    return this.prisma.$transaction(async (transaction): Promise<StartOutcome> => {
      const status = await lockTournament(transaction, tournamentId);
      if (status !== 'open') return 'not-open';
      const players = await transaction.tournamentPlayer.findMany({
        where: { tournamentId },
        orderBy: { joinedAt: 'asc' },
        select: { profileId: true },
      });
      if (players.length < minPlayers) return 'too-few-players';
      const bracket = build(players.map((player) => player.profileId));
      await transaction.tournament.update({
        where: { id: tournamentId },
        data: {
          status: bracket.championId ? 'finished' : 'running',
          winnerId: bracket.championId ?? null,
        },
      });
      await transaction.tournamentMatch.createMany({
        data: bracket.matches.map((match) => ({
          tournamentId,
          round: match.round,
          slot: match.slot,
          ...toMatchColumns(match),
        })),
      });
      return 'started';
    });
  }

  /**
   * Changes the bracket of a tournament while no other change runs on it: reads the matches with
   * the tournament locked, applies the change and saves the bracket.
   *
   * @param tournamentId - Tournament id.
   * @param change - Pure change of the bracket; returns null to change nothing.
   * @returns Whether the bracket changed.
   */
  updateBracket(
    tournamentId: string,
    change: (matches: BracketMatch[]) => BracketUpdate | null,
  ): Promise<boolean> {
    return this.prisma.$transaction(async (transaction) => {
      await lockTournament(transaction, tournamentId);
      const before = await transaction.tournamentMatch.findMany({
        where: { tournamentId },
        orderBy: [{ round: 'asc' }, { slot: 'asc' }],
      });
      const update = change(before);
      if (!update) return false;
      for (const match of update.matches) {
        await transaction.tournamentMatch.update({
          where: {
            tournamentId_round_slot: { tournamentId, round: match.round, slot: match.slot },
          },
          data: toMatchColumns(match),
        });
      }
      if (update.championId) {
        await transaction.tournament.update({
          where: { id: tournamentId },
          data: { status: 'finished', winnerId: update.championId },
        });
      }
      return true;
    });
  }

  /**
   * Records that a player entered the room of a match (the first time only).
   *
   * @param matchId - Tournament match id.
   * @param side - Side of the player.
   * @param at - When the player entered.
   */
  async markArrived(matchId: string, side: MatchSide, at: Date) {
    const column = side === 'A' ? 'arrivedAAt' : 'arrivedBAt';
    await this.prisma.tournamentMatch.updateMany({
      where: { id: matchId, [column]: null },
      data: { [column]: at },
    });
  }
}
