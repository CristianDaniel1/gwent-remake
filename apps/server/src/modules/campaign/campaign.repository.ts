import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

/** Database access for the campaign opponents each account beat. */
@Injectable()
export class CampaignRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Lists the campaign opponents an account beat.
   *
   * @param profileId - Account id.
   * @returns The opponent ids, in the order they were beaten.
   */
  listBeaten(profileId: string) {
    return this.prisma.campaignVictory.findMany({
      where: { profileId },
      orderBy: { beatenAt: 'asc' },
      select: { opponentId: true },
    });
  }

  /**
   * Records the first win against an opponent and gives its hero, in one transaction. A second win
   * (also one sent at the same time) records nothing and gives nothing.
   *
   * @param profileId - Account id.
   * @param opponentId - Campaign opponent beaten.
   * @param heroId - Hero card the opponent gives.
   * @returns Whether this was the first win against the opponent.
   */
  recordFirstWin(profileId: string, opponentId: string, heroId: number) {
    return this.prisma.$transaction(async (transaction) => {
      const created = await transaction.campaignVictory.createMany({
        data: [{ profileId, opponentId }],
        skipDuplicates: true,
      });
      if (!created.count) return false;
      await transaction.collectionCard.upsert({
        where: { profileId_cardId: { profileId, cardId: heroId } },
        create: { profileId, cardId: heroId, count: 1 },
        update: {},
      });
      return true;
    });
  }
}
