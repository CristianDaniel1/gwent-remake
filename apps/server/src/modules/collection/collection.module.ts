import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CollectionController } from './collection.controller';
import { CollectionRepository } from './collection.repository';
import { CollectionService } from './collection.service';

/** Card collections; exports the service so wins give cards and rooms check decks. */
@Module({
  imports: [AuthModule],
  controllers: [CollectionController],
  providers: [CollectionService, CollectionRepository],
  exports: [CollectionService],
})
export class CollectionModule {}
