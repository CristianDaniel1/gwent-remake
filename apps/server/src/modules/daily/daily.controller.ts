import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Query } from '@nestjs/common';
import { DailyService } from './daily.service';
import { DailyParamsDto } from './dto/daily-params.dto';
import { LeaderboardQueryDto } from './dto/leaderboard-query.dto';
import { SubmitDailyDto } from './dto/submit-daily.dto';

/** Daily challenge: send a won challenge and read the ranking of a day. */
@Controller('daily/:date')
export class DailyController {
  constructor(private readonly daily: DailyService) {}

  /**
   * Records a won daily challenge; the server rebuilds the match of the day and replays it.
   *
   * @param params - Challenge day (YYYY-MM-DD).
   * @param body - Profile and every action of the match.
   * @returns The ranking of the day, with the profile's entry.
   * @throws NotFoundException - 404 when the profile does not exist.
   * @throws UnprocessableEntityException - 422 when the day is closed, the match cannot be
   * replayed or the player did not win.
   */
  @Post('entries')
  @HttpCode(HttpStatus.OK)
  submitEntry(@Param() params: DailyParamsDto, @Body() body: SubmitDailyDto) {
    return this.daily.submit(params.date, body);
  }

  /**
   * Reads the ranking of a day.
   *
   * @param params - Challenge day (YYYY-MM-DD).
   * @param query - Profile that asks, to find its own entry.
   * @returns The best entries and the profile's entry.
   */
  @Get('leaderboard')
  getLeaderboard(@Param() params: DailyParamsDto, @Query() query: LeaderboardQueryDto) {
    return this.daily.leaderboard(params.date, query.profileId);
  }
}
