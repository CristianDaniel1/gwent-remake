import { Controller, Get, Param, ParseUUIDPipe, UseGuards } from '@nestjs/common';
import { ProfileOwnerGuard } from '../auth/guards/profile-owner.guard';
import { CollectionService } from './collection.service';

/** Card collection of the signed-in account. */
@Controller('profiles/:profileId/collection')
@UseGuards(ProfileOwnerGuard)
export class CollectionController {
  constructor(private readonly collection: CollectionService) {}

  /**
   * Reads the cards of the account and the next reward of each faction.
   *
   * @param profileId - Account id.
   * @returns The collection.
   * @throws UnauthorizedException - 401 without a session.
   * @throws ForbiddenException - 403 for another player's profile.
   */
  @Get()
  readCollection(@Param('profileId', ParseUUIDPipe) profileId: string) {
    return this.collection.view(profileId);
  }
}
