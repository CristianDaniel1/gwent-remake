import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CollectionModule } from '../collection/collection.module';
import { ProfilesModule } from '../profiles/profiles.module';
import { MatchReplayer } from './match-replayer';
import { MatchesController } from './matches.controller';
import { MatchesRepository } from './matches.repository';
import { MatchesService } from './matches.service';

/**
 * Match history; exports the service (the multiplayer rooms save finished matches) and the replayer
 * (the daily challenge checks matches).
 */
@Module({
  imports: [ProfilesModule, AuthModule, CollectionModule],
  controllers: [MatchesController],
  providers: [MatchesService, MatchesRepository, MatchReplayer],
  exports: [MatchesService, MatchReplayer],
})
export class MatchesModule {}
