import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

/** Database access for the cards each account won. */
@Injectable()
export class CollectionRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Lists the cards an account won.
   *
   * @param profileId - Account id.
   * @returns The card ids and copies won.
   */
  listWon(profileId: string) {
    return this.prisma.collectionCard.findMany({
      where: { profileId },
      select: { cardId: true, count: true },
    });
  }

  /**
   * Adds one copy of a card to an account, in one statement.
   *
   * @param profileId - Account id.
   * @param cardId - Card won.
   */
  async addCopy(profileId: string, cardId: number) {
    await this.prisma.collectionCard.upsert({
      where: { profileId_cardId: { profileId, cardId } },
      create: { profileId, cardId, count: 1 },
      update: { count: { increment: 1 } },
    });
  }
}
