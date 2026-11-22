import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { ZodValidationPipe } from 'nestjs-zod';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { validateEnv } from './config/env';
import { AchievementsModule } from './modules/achievements/achievements.module';
import { AuthModule } from './modules/auth/auth.module';
import { CampaignModule } from './modules/campaign/campaign.module';
import { CollectionModule } from './modules/collection/collection.module';
import { DailyModule } from './modules/daily/daily.module';
import { DecksModule } from './modules/decks/decks.module';
import { HealthController } from './modules/health/health.controller';
import { MatchesModule } from './modules/matches/matches.module';
import { ProfilesModule } from './modules/profiles/profiles.module';
import { TournamentsModule } from './modules/tournaments/tournaments.module';
import { RealtimeModule } from './modules/realtime/realtime.module';
import { PrismaModule } from './prisma/prisma.module';

/** Root module: configuration, database, feature modules, global validation and error format. */
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    PrismaModule,
    ProfilesModule,
    AuthModule,
    CollectionModule,
    AchievementsModule,
    CampaignModule,
    DecksModule,
    MatchesModule,
    DailyModule,
    TournamentsModule,
    RealtimeModule,
  ],
  controllers: [HealthController],
  providers: [
    { provide: APP_PIPE, useClass: ZodValidationPipe },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
  ],
})
export class AppModule {}
