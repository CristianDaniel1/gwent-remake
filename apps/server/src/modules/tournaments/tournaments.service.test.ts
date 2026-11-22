import { ConflictException, Logger } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TOURNAMENT_NO_SHOW_MS } from '@gwent/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OTHER_PROFILE_ID, PROFILE_ID } from '../../../test/constants/test.constants';
import { TOURNAMENT_CLOCK } from './constants/tournaments.constants';
import type { BracketUpdate, TournamentRow } from './interfaces/tournament.interfaces';
import { TournamentsRepository } from './tournaments.repository';
import { TournamentsService } from './tournaments.service';

const MATCH_ID = '44444444-4444-4444-8444-444444444444';
const READY_AT = new Date('2026-11-22T12:00:00Z');

const tournamentRow = (arrived: { a?: Date; b?: Date } = {}): TournamentRow => ({
  id: '33333333-3333-4333-8333-333333333333',
  code: 'CUP23',
  name: 'Copa',
  hostId: PROFILE_ID,
  slots: 4,
  mutators: [],
  cardMode: 'free',
  status: 'running',
  winnerId: null,
  createdAt: READY_AT,
  players: [
    { profileId: PROFILE_ID, profile: { name: 'Vesemir' } },
    { profileId: OTHER_PROFILE_ID, profile: { name: 'Lambert' } },
  ],
  matches: [
    {
      id: MATCH_ID,
      round: 1,
      slot: 0,
      playerAId: PROFILE_ID,
      playerBId: OTHER_PROFILE_ID,
      status: 'ready',
      winnerId: null,
      decidedBy: null,
      readyAt: READY_AT,
      arrivedAAt: arrived.a ?? null,
      arrivedBAt: arrived.b ?? null,
    },
  ],
});

describe('TournamentsService', () => {
  const repository = {
    findByCode: vi.fn<TournamentsRepository['findByCode']>(),
    findByMatch: vi.fn<TournamentsRepository['findByMatch']>(),
    updateBracket: vi.fn<TournamentsRepository['updateBracket']>(),
    markArrived: vi.fn<TournamentsRepository['markArrived']>(),
  };
  const clock = { now: () => new Date(READY_AT.getTime() + TOURNAMENT_NO_SHOW_MS) };
  let service: TournamentsService;
  let saved: BracketUpdate | null;

  beforeEach(async () => {
    vi.restoreAllMocks();
    vi.resetAllMocks();
    saved = null;
    repository.updateBracket.mockImplementation((_, change) => {
      const row = tournamentRow();
      saved = change(row.matches);
      return Promise.resolve(!!saved);
    });
    const moduleRef = await Test.createTestingModule({
      providers: [
        TournamentsService,
        { provide: TournamentsRepository, useValue: repository },
        { provide: TOURNAMENT_CLOCK, useValue: clock },
      ],
    }).compile();
    service = moduleRef.get(TournamentsService);
  });

  describe('claimWalkover', () => {
    it('gives the match to a player who came when the opponent did not come in time', async () => {
      repository.findByCode.mockResolvedValue(tournamentRow({ a: READY_AT }));
      await service.claimWalkover('CUP23', MATCH_ID, PROFILE_ID);
      expect(saved?.championId).toBe(PROFILE_ID);
      expect(saved?.matches[0]).toMatchObject({ winnerId: PROFILE_ID, decidedBy: 'walkover' });
    });

    it.each([
      ['the player did not come either', {}],
      ['the opponent came', { a: READY_AT, b: READY_AT }],
    ])('refuses the claim when %s', async (_, arrived) => {
      repository.findByCode.mockResolvedValue(tournamentRow(arrived));
      await expect(service.claimWalkover('CUP23', MATCH_ID, PROFILE_ID)).rejects.toBeInstanceOf(
        ConflictException,
      );
    });
  });

  describe('enterMatch', () => {
    it('seats each player on their side and records the arrival', async () => {
      repository.findByMatch.mockResolvedValue(tournamentRow());
      await expect(service.enterMatch(MATCH_ID, OTHER_PROFILE_ID)).resolves.toEqual({
        tournamentCode: 'CUP23',
        seat: 'p2',
        mutators: [],
        cardMode: 'free',
      });
      expect(repository.markArrived).toHaveBeenCalledWith(MATCH_ID, 'B', clock.now());
    });

    it('refuses an account that does not play the match', async () => {
      repository.findByMatch.mockResolvedValue(tournamentRow());
      await expect(service.enterMatch(MATCH_ID)).rejects.toThrow('NOT_YOUR_MATCH');
    });
  });

  describe('reportResult', () => {
    it('moves the winner of a room on', async () => {
      repository.findByMatch.mockResolvedValue(tournamentRow());
      await service.reportResult(MATCH_ID, OTHER_PROFILE_ID);
      expect(saved?.championId).toBe(OTHER_PROFILE_ID);
    });

    it('ignores a match the host already decided by walkover', async () => {
      const row = tournamentRow();
      const decided = {
        ...row,
        matches: row.matches.map((match) => ({ ...match, status: 'finished' as const })),
      };
      repository.findByMatch.mockResolvedValue(decided);
      const logged = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
      await service.reportResult(MATCH_ID, PROFILE_ID);
      expect(repository.updateBracket).not.toHaveBeenCalled();
      expect(logged).not.toHaveBeenCalled();
    });

    it('changes nothing for a draw', async () => {
      await service.reportResult(MATCH_ID, null);
      expect(repository.findByMatch).not.toHaveBeenCalled();
    });

    it('logs a failure instead of throwing', async () => {
      const logged = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
      repository.findByMatch.mockRejectedValue(new Error('database down'));
      await expect(service.reportResult(MATCH_ID, PROFILE_ID)).resolves.toBeUndefined();
      expect(logged).toHaveBeenCalledWith(
        `Could not record the tournament match ${MATCH_ID}`,
        expect.any(String),
      );
    });
  });
});
