import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import type { Profile } from '@gwent/shared';
import { CurrentProfile } from '../auth/decorators/current-profile.decorator';
import { OptionalSessionGuard } from '../auth/guards/optional-session.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { DailyService } from './daily.service';
import { DailyParamsDto } from './dto/daily-params.dto';
import { SubmitDailyDto } from './dto/submit-daily.dto';

/** Daily challenge: send a won challenge and read the ranking of a day. */
@Controller('daily/:date')
export class DailyController {
  constructor(private readonly daily: DailyService) {}

  /**
   * Records a won daily challenge of the signed-in player; the server rebuilds the match of the
   * day and replays it.
   *
   * @param params - Challenge day (YYYY-MM-DD).
   * @param body - Every action of the match.
   * @param profile - Signed-in profile.
   * @returns The ranking of the day, with the profile's entry.
   * @throws UnauthorizedException - 401 without a session.
   * @throws UnprocessableEntityException - 422 when the day is closed, the match cannot be
   * replayed or the player did not win.
   */
  @Post('entries')
  @HttpCode(HttpStatus.OK)
  @UseGuards(SessionGuard)
  submitEntry(
    @Param() params: DailyParamsDto,
    @Body() body: SubmitDailyDto,
    @CurrentProfile() profile: Profile,
  ) {
    return this.daily.submit(params.date, profile.id, body);
  }

  /**
   * Reads the ranking of a day, marking the signed-in player's entry.
   *
   * @param params - Challenge day (YYYY-MM-DD).
   * @param profile - Signed-in profile, if any.
   * @returns The best entries and the profile's entry.
   */
  @Get('leaderboard')
  @UseGuards(OptionalSessionGuard)
  getLeaderboard(@Param() params: DailyParamsDto, @CurrentProfile() profile?: Profile) {
    return this.daily.leaderboard(params.date, profile?.id);
  }
}
