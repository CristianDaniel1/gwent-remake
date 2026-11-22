import { Controller, Get, Param, ParseUUIDPipe, UseGuards } from '@nestjs/common';
import { ProfileOwnerGuard } from '../auth/guards/profile-owner.guard';
import { AchievementsService } from './achievements.service';

/** Achievements and statistics of the signed-in account. */
@Controller('profiles/:profileId')
@UseGuards(ProfileOwnerGuard)
export class AchievementsController {
  constructor(private readonly achievements: AchievementsService) {}

  /**
   * Lists every achievement with the account's progress; unlocks (and rewards) the ones reached
   * by matches recorded before achievements existed.
   *
   * @param profileId - Account id.
   * @returns The achievements, with progress and unlock date.
   * @throws UnauthorizedException - 401 without a session.
   * @throws ForbiddenException - 403 for another player's profile.
   */
  @Get('achievements')
  listAchievements(@Param('profileId', ParseUUIDPipe) profileId: string) {
    return this.achievements.list(profileId);
  }

  /**
   * Sums up the latest matches of the account.
   *
   * @param profileId - Account id.
   * @returns Results, results by faction, the most played cards and the averages.
   * @throws UnauthorizedException - 401 without a session.
   * @throws ForbiddenException - 403 for another player's profile.
   */
  @Get('stats')
  readStats(@Param('profileId', ParseUUIDPipe) profileId: string) {
    return this.achievements.stats(profileId);
  }
}
