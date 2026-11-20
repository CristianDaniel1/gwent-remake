import { Module } from '@nestjs/common';
import { ProfilesRepository } from './profiles.repository';
import { ProfilesService } from './profiles.service';

/** Player accounts; exports the service for sign-in, decks, matches and the daily challenge. */
@Module({
  providers: [ProfilesService, ProfilesRepository],
  exports: [ProfilesService],
})
export class ProfilesModule {}
