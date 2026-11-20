import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import type { Env } from '../../config/env';
import { ProfilesModule } from '../profiles/profiles.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AUTH_CLOCK, AUTH_RATE_WINDOW_MS } from './constants/auth.constants';
import { OptionalSessionGuard } from './guards/optional-session.guard';
import { ProfileOwnerGuard } from './guards/profile-owner.guard';
import { SessionGuard } from './guards/session.guard';
import { SessionsRepository } from './sessions.repository';

/** Accounts and sessions; exports the guards that protect the other modules' routes. */
@Module({
  imports: [
    ProfilesModule,
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => [
        { ttl: AUTH_RATE_WINDOW_MS, limit: config.get('AUTH_RATE_LIMIT', { infer: true }) },
      ],
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    SessionsRepository,
    SessionGuard,
    OptionalSessionGuard,
    ProfileOwnerGuard,
    { provide: AUTH_CLOCK, useValue: { now: () => new Date() } },
  ],
  exports: [AuthService, SessionGuard, OptionalSessionGuard, ProfileOwnerGuard],
})
export class AuthModule {}
