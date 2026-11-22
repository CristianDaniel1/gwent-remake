import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import type { Profile } from '@gwent/shared';
import { CurrentProfile } from '../auth/decorators/current-profile.decorator';
import { ProfileOwnerGuard } from '../auth/guards/profile-owner.guard';
import { SessionGuard } from '../auth/guards/session.guard';
import { CreateTournamentDto } from './dto/create-tournament.dto';
import { TournamentMatchParamsDto } from './dto/tournament-match-params.dto';
import { TournamentParamsDto } from './dto/tournament-params.dto';
import { WalkoverDto } from './dto/walkover.dto';
import { TournamentsService } from './tournaments.service';

/** Tournaments between friends: create, join, start, read the bracket and decide walkovers. */
@Controller()
export class TournamentsController {
  constructor(private readonly tournaments: TournamentsService) {}

  /**
   * Creates a tournament hosted by the signed-in account.
   *
   * @param body - Name, places, match rules and card mode.
   * @param profile - Signed-in profile (the host).
   * @returns The new tournament.
   * @throws UnauthorizedException - 401 without a session.
   * @throws UnprocessableEntityException - 422 for an unknown match rule.
   */
  @Post('tournaments')
  @UseGuards(SessionGuard)
  createTournament(@Body() body: CreateTournamentDto, @CurrentProfile() profile: Profile) {
    return this.tournaments.create(profile.id, body);
  }

  /**
   * Reads a tournament with its players and bracket.
   *
   * @param params - Tournament code.
   * @returns The tournament.
   * @throws NotFoundException - 404 for an unknown code.
   */
  @Get('tournaments/:code')
  getTournament(@Param() params: TournamentParamsDto) {
    return this.tournaments.view(params.code);
  }

  /**
   * Adds the signed-in account to an open tournament.
   *
   * @param params - Tournament code.
   * @param profile - Signed-in profile.
   * @returns The tournament.
   * @throws UnauthorizedException - 401 without a session.
   * @throws NotFoundException - 404 for an unknown code.
   * @throws ConflictException - 409 when it is full or already started.
   */
  @Post('tournaments/:code/players')
  @HttpCode(HttpStatus.OK)
  @UseGuards(SessionGuard)
  joinTournament(@Param() params: TournamentParamsDto, @CurrentProfile() profile: Profile) {
    return this.tournaments.join(params.code, profile.id);
  }

  /**
   * Removes the signed-in account from a tournament that did not start.
   *
   * @param params - Tournament code.
   * @param profile - Signed-in profile.
   * @returns The tournament.
   * @throws UnauthorizedException - 401 without a session.
   * @throws NotFoundException - 404 for an unknown code.
   * @throws ConflictException - 409 when it already started or the account is the host.
   */
  @Delete('tournaments/:code/players/me')
  @UseGuards(SessionGuard)
  leaveTournament(@Param() params: TournamentParamsDto, @CurrentProfile() profile: Profile) {
    return this.tournaments.leave(params.code, profile.id);
  }

  /**
   * Starts a tournament: draws the bracket.
   *
   * @param params - Tournament code.
   * @param profile - Signed-in profile (must be the host).
   * @returns The tournament with its bracket.
   * @throws UnauthorizedException - 401 without a session.
   * @throws ForbiddenException - 403 for anyone but the host.
   * @throws NotFoundException - 404 for an unknown code.
   * @throws ConflictException - 409 when it already started or has too few players.
   */
  @Post('tournaments/:code/start')
  @HttpCode(HttpStatus.OK)
  @UseGuards(SessionGuard)
  startTournament(@Param() params: TournamentParamsDto, @CurrentProfile() profile: Profile) {
    return this.tournaments.start(params.code, profile.id);
  }

  /**
   * Gives a ready match to one of its players (the host decides).
   *
   * @param params - Tournament code and match id.
   * @param body - Player who gets the match.
   * @param profile - Signed-in profile (must be the host).
   * @returns The tournament.
   * @throws UnauthorizedException - 401 without a session.
   * @throws ForbiddenException - 403 for anyone but the host.
   * @throws NotFoundException - 404 for an unknown tournament or match.
   * @throws ConflictException - 409 when the match is not ready or the winner does not play it.
   */
  @Post('tournaments/:code/matches/:matchId/walkover')
  @HttpCode(HttpStatus.OK)
  @UseGuards(SessionGuard)
  giveWalkover(
    @Param() params: TournamentMatchParamsDto,
    @Body() body: WalkoverDto,
    @CurrentProfile() profile: Profile,
  ) {
    return this.tournaments.walkover(params.code, params.matchId, profile.id, body.winnerId);
  }

  /**
   * Takes a ready match by walkover when the opponent did not come to the room in time.
   *
   * @param params - Tournament code and match id.
   * @param profile - Signed-in profile (a player of the match).
   * @returns The tournament.
   * @throws UnauthorizedException - 401 without a session.
   * @throws ForbiddenException - 403 for an account that does not play the match.
   * @throws NotFoundException - 404 for an unknown tournament or match.
   * @throws ConflictException - 409 while the opponent still has time to come.
   */
  @Post('tournaments/:code/matches/:matchId/claim')
  @HttpCode(HttpStatus.OK)
  @UseGuards(SessionGuard)
  claimWalkover(@Param() params: TournamentMatchParamsDto, @CurrentProfile() profile: Profile) {
    return this.tournaments.claimWalkover(params.code, params.matchId, profile.id);
  }

  /**
   * Lists the latest tournaments of the signed-in account.
   *
   * @param profileId - Account id.
   * @returns The tournaments, newest first.
   * @throws UnauthorizedException - 401 without a session.
   * @throws ForbiddenException - 403 for another player's profile.
   */
  @Get('profiles/:profileId/tournaments')
  @UseGuards(ProfileOwnerGuard)
  listTournaments(@Param('profileId', ParseUUIDPipe) profileId: string) {
    return this.tournaments.listByPlayer(profileId);
  }
}
