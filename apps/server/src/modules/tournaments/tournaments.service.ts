import { randomInt } from 'node:crypto';
import {
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { getMutator } from '@gwent/engine';
import {
  MutatorsSchema,
  TOURNAMENT_MIN_PLAYERS,
  TOURNAMENT_NO_SHOW_MS,
  type CreateTournament,
  type Tournament,
  type TournamentSummary,
} from '@gwent/shared';
import { describeError } from '../../common/helpers/describe-error';
import { randomRoomCode } from '../../common/helpers/room-code';
import { Prisma } from '../../generated/prisma/client';
import {
  TOURNAMENT_CLOCK,
  TOURNAMENT_CODE_ATTEMPTS,
  TOURNAMENT_LIST_LIMIT,
} from './constants/tournaments.constants';
import { TournamentMatchError } from './errors/tournament-match.error';
import { buildBracket, decideMatch } from './helpers/bracket';
import { sideOf } from './helpers/match-side';
import { toTournament, toTournamentSummary } from './helpers/tournament.mappers';
import type {
  BracketMatch,
  MatchEntry,
  TournamentClock,
  TournamentReporter,
  TournamentRow,
} from './interfaces/tournament.interfaces';
import { TournamentsRepository } from './tournaments.repository';

const shuffled = <T>(items: readonly T[]): T[] => {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index--) {
    const other = randomInt(index + 1);
    [copy[index], copy[other]] = [copy[other] as T, copy[index] as T];
  }
  return copy;
};

const isUniqueViolation = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';

const findMatch = (row: TournamentRow, matchId: string) =>
  row.matches.find((match) => match.id === matchId);

/** Elimination tournaments between accounts: players, bracket, results and walkovers. */
@Injectable()
export class TournamentsService implements TournamentReporter {
  private readonly logger = new Logger(TournamentsService.name);

  constructor(
    private readonly tournaments: TournamentsRepository,
    @Inject(TOURNAMENT_CLOCK) private readonly clock: TournamentClock,
  ) {}

  /**
   * Creates a tournament with the host as its first player.
   *
   * @param hostId - Signed-in account creating it.
   * @param input - Name, places, match rules and card mode.
   * @returns The new tournament.
   * @throws UnprocessableEntityException - When a match rule does not exist.
   */
  async create(hostId: string, input: CreateTournament): Promise<Tournament> {
    const mutators = [...new Set(input.mutators ?? [])];
    if (!mutators.every((id) => getMutator(id))) {
      throw new UnprocessableEntityException('Unknown mutators');
    }
    const tournament = {
      name: input.name,
      hostId,
      slots: input.slots,
      mutators,
      cardMode: input.cardMode ?? 'free',
    };
    for (let attempt = 1; ; attempt++) {
      try {
        const row = await this.tournaments.create({ ...tournament, code: randomRoomCode() });
        return toTournament(row);
      } catch (error) {
        if (!isUniqueViolation(error) || attempt >= TOURNAMENT_CODE_ATTEMPTS) throw error;
      }
    }
  }

  /**
   * Reads a tournament.
   *
   * @param code - Tournament code.
   * @returns The tournament with its players and bracket.
   * @throws NotFoundException - When the code does not exist.
   */
  async view(code: string): Promise<Tournament> {
    const row = await this.getRow(code);
    return toTournament(row);
  }

  /**
   * Lists the latest tournaments an account takes part in.
   *
   * @param profileId - Account id.
   * @returns Up to TOURNAMENT_LIST_LIMIT tournaments, newest first.
   */
  async listByPlayer(profileId: string): Promise<TournamentSummary[]> {
    const rows = await this.tournaments.listByPlayer(profileId, TOURNAMENT_LIST_LIMIT);
    return rows.map(toTournamentSummary);
  }

  /**
   * Adds an account to an open tournament.
   *
   * @param code - Tournament code.
   * @param profileId - Account joining.
   * @returns The tournament.
   * @throws NotFoundException - When the code does not exist.
   * @throws ConflictException - When the tournament already started or is full.
   */
  async join(code: string, profileId: string): Promise<Tournament> {
    const row = await this.getRow(code);
    const isPlayer = row.players.some((player) => player.profileId === profileId);
    if (isPlayer) return toTournament(row);
    if (row.status !== 'open') throw new ConflictException('The tournament already started');
    const added = await this.tournaments.addPlayer(row.id, profileId, row.slots);
    if (!added) throw new ConflictException('The tournament is full or already started');
    return this.view(code);
  }

  /**
   * Removes an account from a tournament that did not start yet. The host cannot leave.
   *
   * @param code - Tournament code.
   * @param profileId - Account leaving.
   * @returns The tournament.
   * @throws NotFoundException - When the code does not exist.
   * @throws ConflictException - When the tournament already started or the account is the host.
   */
  async leave(code: string, profileId: string): Promise<Tournament> {
    const row = await this.getRow(code);
    if (row.hostId === profileId) throw new ConflictException('The host cannot leave');
    if (row.status !== 'open') throw new ConflictException('The tournament already started');
    await this.tournaments.removePlayer(row.id, profileId);
    return this.view(code);
  }

  /**
   * Starts a tournament: draws the bracket and decides the byes.
   *
   * @param code - Tournament code.
   * @param profileId - Account asking (must be the host).
   * @returns The tournament with its bracket.
   * @throws NotFoundException - When the code does not exist.
   * @throws ForbiddenException - When the account is not the host.
   * @throws ConflictException - When it already started or has too few players.
   */
  async start(code: string, profileId: string): Promise<Tournament> {
    const row = await this.getRow(code);
    if (row.hostId !== profileId) throw new ForbiddenException('Only the host can start it');
    const now = this.clock.now();
    const outcome = await this.tournaments.start(
      row.id,
      (playerIds) => buildBracket(shuffled(playerIds), now),
      TOURNAMENT_MIN_PLAYERS,
    );
    if (outcome === 'not-open') throw new ConflictException('The tournament already started');
    if (outcome === 'too-few-players') {
      throw new ConflictException('The tournament needs more players');
    }
    return this.view(code);
  }

  /**
   * Gives a ready match to one of its players without playing it (the host decides).
   *
   * @param code - Tournament code.
   * @param matchId - Tournament match id.
   * @param profileId - Account asking (must be the host).
   * @param winnerId - Player who gets the match.
   * @returns The tournament.
   * @throws NotFoundException - When the tournament or the match does not exist.
   * @throws ForbiddenException - When the account is not the host.
   * @throws ConflictException - When the match is not ready or the winner does not play it.
   */
  async walkover(
    code: string,
    matchId: string,
    profileId: string,
    winnerId: string,
  ): Promise<Tournament> {
    const row = await this.getRow(code);
    if (row.hostId !== profileId) throw new ForbiddenException('Only the host can give a walkover');
    await this.decide(row, matchId, winnerId, 'walkover');
    return this.view(code);
  }

  /**
   * Takes a ready match by walkover when the opponent did not come to the room in time.
   *
   * @param code - Tournament code.
   * @param matchId - Tournament match id.
   * @param profileId - Player claiming the match.
   * @returns The tournament.
   * @throws NotFoundException - When the tournament or the match does not exist.
   * @throws ForbiddenException - When the account does not play the match.
   * @throws ConflictException - When the claim is not allowed yet.
   */
  async claimWalkover(code: string, matchId: string, profileId: string): Promise<Tournament> {
    const row = await this.getRow(code);
    const match = findMatch(row, matchId);
    if (!match) throw new NotFoundException('Match not found');
    const side = sideOf(match, profileId);
    if (!side) throw new ForbiddenException('This match belongs to other players');
    const came = side === 'A' ? match.arrivedAAt : match.arrivedBAt;
    const opponentCame = side === 'A' ? match.arrivedBAt : match.arrivedAAt;
    const waited = match.readyAt && this.clock.now().getTime() - match.readyAt.getTime();
    if (!came || opponentCame || !waited || waited < TOURNAMENT_NO_SHOW_MS) {
      throw new ConflictException('The opponent still has time to come');
    }
    await this.decide(row, matchId, profileId, 'walkover');
    return this.view(code);
  }

  /**
   * Checks that an account may play a match now and records that it entered the room.
   *
   * @param matchId - Tournament match id.
   * @param profileId - Account entering, if signed in.
   * @returns The room seat, match rules and card mode.
   * @throws TournamentMatchError - TOURNAMENT_MATCH_NOT_FOUND, NOT_YOUR_MATCH or MATCH_NOT_READY.
   */
  async enterMatch(matchId: string, profileId?: string): Promise<MatchEntry> {
    const row = await this.tournaments.findByMatch(matchId);
    const match = row && findMatch(row, matchId);
    if (!row || !match) throw new TournamentMatchError('TOURNAMENT_MATCH_NOT_FOUND');
    const side = sideOf(match, profileId);
    if (!side) throw new TournamentMatchError('NOT_YOUR_MATCH');
    if (match.status !== 'ready') throw new TournamentMatchError('MATCH_NOT_READY');
    await this.tournaments.markArrived(matchId, side, this.clock.now());
    return {
      tournamentCode: row.code,
      seat: side === 'A' ? 'p1' : 'p2',
      mutators: MutatorsSchema.parse(row.mutators),
      cardMode: row.cardMode,
    };
  }

  /**
   * Moves the winner of a match played in a room on. A draw changes nothing (the players play
   * again), and neither does a match the host already decided by walkover. Never throws: a
   * failure here must not affect the room.
   *
   * @param matchId - Tournament match id.
   * @param winnerId - Profile that won, or null for a draw.
   */
  async reportResult(matchId: string, winnerId: string | null): Promise<void> {
    if (!winnerId) return;
    try {
      const row = await this.tournaments.findByMatch(matchId);
      if (!row || findMatch(row, matchId)?.status !== 'ready') return;
      await this.decide(row, matchId, winnerId, null);
    } catch (error) {
      this.logger.error(`Could not record the tournament match ${matchId}`, describeError(error));
    }
  }

  private async decide(
    row: TournamentRow,
    matchId: string,
    winnerId: string,
    decidedBy: BracketMatch['decidedBy'],
  ) {
    const decided = findMatch(row, matchId);
    if (!decided) throw new NotFoundException('Match not found');
    if (!sideOf(decided, winnerId)) {
      throw new ConflictException('The winner does not play this match');
    }
    const now = this.clock.now();
    const changed = await this.tournaments.updateBracket(row.id, (matches) => {
      const current = matches.find(
        (match) => match.round === decided.round && match.slot === decided.slot,
      );
      if (current?.status !== 'ready') return null;
      return decideMatch(matches, decided, winnerId, decidedBy, now);
    });
    if (!changed) throw new ConflictException('The match is not ready');
  }

  private async getRow(code: string): Promise<TournamentRow> {
    const row = await this.tournaments.findByCode(code);
    if (!row) throw new NotFoundException('Tournament not found');
    return row;
  }
}
