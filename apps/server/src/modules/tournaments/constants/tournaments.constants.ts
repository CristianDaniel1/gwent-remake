import type { Prisma } from '../../../generated/prisma/client';

/** Tournaments listed for an account. */
export const TOURNAMENT_LIST_LIMIT = 20;

/** Attempts to draw a tournament code that is not in use. */
export const TOURNAMENT_CODE_ATTEMPTS = 10;

/** Injection token of the TournamentReporter used by the multiplayer rooms. */
export const TOURNAMENT_REPORTER = Symbol('TOURNAMENT_REPORTER');

/** Columns read to show a tournament. */
export const TOURNAMENT_SELECT = {
  id: true,
  code: true,
  name: true,
  hostId: true,
  slots: true,
  mutators: true,
  cardMode: true,
  status: true,
  winnerId: true,
  createdAt: true,
  players: {
    orderBy: { joinedAt: 'asc' },
    select: { profileId: true, profile: { select: { name: true } } },
  },
  matches: {
    orderBy: [{ round: 'asc' }, { slot: 'asc' }],
    select: {
      id: true,
      round: true,
      slot: true,
      playerAId: true,
      playerBId: true,
      status: true,
      winnerId: true,
      decidedBy: true,
      readyAt: true,
      arrivedAAt: true,
      arrivedBAt: true,
    },
  },
} satisfies Prisma.TournamentSelect;

/** Injection token of the clock that tells when matches become ready and players arrive. */
export const TOURNAMENT_CLOCK = Symbol('TOURNAMENT_CLOCK');
