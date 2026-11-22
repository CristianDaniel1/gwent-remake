import { Module } from '@nestjs/common';
import { AchievementsModule } from '../achievements/achievements.module';
import { AuthModule } from '../auth/auth.module';
import { CollectionModule } from '../collection/collection.module';
import { MatchesModule } from '../matches/matches.module';
import { ProfilesModule } from '../profiles/profiles.module';
import { DAILY_CLOCK } from './constants/daily.constants';
import { DailyController } from './daily.controller';
import { DailyRepository } from './daily.repository';
import { DailyService } from './daily.service';
import type { DailyClock } from './interfaces/daily.interfaces';

const systemClock: DailyClock = { now: () => new Date() };

/** Daily challenge ranking. */
@Module({
  imports: [AchievementsModule, ProfilesModule, MatchesModule, AuthModule, CollectionModule],
  controllers: [DailyController],
  providers: [DailyService, DailyRepository, { provide: DAILY_CLOCK, useValue: systemClock }],
})
export class DailyModule {}
