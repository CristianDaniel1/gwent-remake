import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { TOURNAMENT_CLOCK } from './constants/tournaments.constants';
import type { TournamentClock } from './interfaces/tournament.interfaces';
import { TournamentsController } from './tournaments.controller';
import { TournamentsRepository } from './tournaments.repository';
import { TournamentsService } from './tournaments.service';

const systemClock: TournamentClock = { now: () => new Date() };

/** Tournaments; exports the service so the rooms check players and report results. */
@Module({
  imports: [AuthModule],
  controllers: [TournamentsController],
  providers: [
    TournamentsService,
    TournamentsRepository,
    { provide: TOURNAMENT_CLOCK, useValue: systemClock },
  ],
  exports: [TournamentsService],
})
export class TournamentsModule {}
