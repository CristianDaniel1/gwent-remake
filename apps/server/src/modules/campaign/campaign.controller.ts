import { Controller, Get, Param, ParseUUIDPipe, UseGuards } from '@nestjs/common';
import { ProfileOwnerGuard } from '../auth/guards/profile-owner.guard';
import { CampaignService } from './campaign.service';

/** Campaign progress of the signed-in account. */
@Controller('profiles/:profileId/campaign')
@UseGuards(ProfileOwnerGuard)
export class CampaignController {
  constructor(private readonly campaign: CampaignService) {}

  /**
   * Reads which campaign opponents the account beat.
   *
   * @param profileId - Account id.
   * @returns The campaign progress.
   * @throws UnauthorizedException - 401 without a session.
   * @throws ForbiddenException - 403 for another player's profile.
   */
  @Get()
  readProgress(@Param('profileId', ParseUUIDPipe) profileId: string) {
    return this.campaign.progress(profileId);
  }
}
