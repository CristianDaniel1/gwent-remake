import { Injectable } from '@nestjs/common';
import type { MatchFacts } from '@gwent/engine';
import { Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { DAILY_REPLAY_SELECT, MATCH_REPLAY_SELECT } from './constants/achievements.constants';
import type { AchievementUnlock } from './interfaces/achievements.interfaces';

const toJson = (facts: MatchFacts) => facts as Prisma.InputJsonValue;

/**
 * Database access for achievements: the unlocked ones and the facts of the matches they are
 * measured over (stored with each match and each daily challenge).
 */
@Injectable()
export class AchievementsRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Lists the facts of the latest matches and daily challenges of an account (including the JSON
   * null of the ones that could not be replayed).
   *
   * @param profileId - Account id.
   * @param take - Maximum matches and maximum daily challenges.
   * @returns The stored facts (still unchecked JSON), newest matches first.
   */
  async listFacts(profileId: string, take: number) {
    const matches = await this.prisma.match.findMany({
      where: { profileId, NOT: { facts: { equals: Prisma.DbNull } } },
      orderBy: { createdAt: 'desc' },
      take,
      select: { facts: true },
    });
    const daily = await this.prisma.dailyEntry.findMany({
      where: { profileId, NOT: { facts: { equals: Prisma.DbNull } } },
      orderBy: { date: 'desc' },
      take,
      select: { facts: true },
    });
    return [...matches, ...daily].map((row) => row.facts);
  }

  /**
   * Lists matches recorded before achievements existed, which have no facts yet (database NULL;
   * the JSON null of an unreplayable match is not listed).
   *
   * @param profileId - Account id.
   * @param take - Maximum number of matches.
   * @returns What is needed to replay each one.
   */
  listMatchesWithoutFacts(profileId: string, take: number) {
    return this.prisma.match.findMany({
      where: { profileId, facts: { equals: Prisma.DbNull } },
      orderBy: { createdAt: 'desc' },
      take,
      select: MATCH_REPLAY_SELECT,
    });
  }

  /**
   * Lists daily challenges recorded before achievements existed, which have no facts yet.
   *
   * @param profileId - Account id.
   * @param take - Maximum number of entries.
   * @returns The day and actions of each one.
   */
  listDailyWithoutFacts(profileId: string, take: number) {
    return this.prisma.dailyEntry.findMany({
      where: { profileId, facts: { equals: Prisma.DbNull } },
      orderBy: { date: 'desc' },
      take,
      select: DAILY_REPLAY_SELECT,
    });
  }

  /**
   * Stores the facts of an old match.
   *
   * @param id - Match id.
   * @param facts - Facts rebuilt by replaying it.
   */
  async setMatchFacts(id: string, facts: MatchFacts) {
    await this.prisma.match.update({ where: { id }, data: { facts: toJson(facts) } });
  }

  /**
   * Marks an old match that can no longer be replayed, so it is not tried again (it has no facts
   * and counts for nothing).
   *
   * @param id - Match id.
   */
  async markMatchUnreplayable(id: string) {
    await this.prisma.match.update({ where: { id }, data: { facts: Prisma.JsonNull } });
  }

  /**
   * Marks an old daily challenge that can no longer be replayed, so it is not tried again.
   *
   * @param id - Daily entry id.
   */
  async markDailyUnreplayable(id: string) {
    await this.prisma.dailyEntry.update({ where: { id }, data: { facts: Prisma.JsonNull } });
  }

  /**
   * Stores the facts of an old daily challenge.
   *
   * @param id - Daily entry id.
   * @param facts - Facts rebuilt by replaying it.
   */
  async setDailyFacts(id: string, facts: MatchFacts) {
    await this.prisma.dailyEntry.update({ where: { id }, data: { facts: toJson(facts) } });
  }

  /**
   * Lists the achievements an account unlocked.
   *
   * @param profileId - Account id.
   * @returns The achievement ids and when they were unlocked.
   */
  listUnlocked(profileId: string) {
    return this.prisma.achievement.findMany({
      where: { profileId },
      select: { id: true, unlockedAt: true },
    });
  }

  /**
   * Unlocks achievements and gives their leaders, in one transaction. An achievement that is
   * already unlocked (for example by a request at the same time) is skipped with its reward.
   *
   * @param profileId - Account id.
   * @param unlocks - Achievements to unlock, with the leader each one gives.
   * @returns The ids actually unlocked by this call.
   */
  unlock(profileId: string, unlocks: AchievementUnlock[]) {
    return this.prisma.$transaction(async (transaction) => {
      const unlocked: string[] = [];
      for (const { id, reward } of unlocks) {
        const created = await transaction.achievement.createMany({
          data: [{ profileId, id }],
          skipDuplicates: true,
        });
        if (!created.count) continue;
        unlocked.push(id);
        if (reward === undefined) continue;
        await transaction.collectionCard.upsert({
          where: { profileId_cardId: { profileId, cardId: reward } },
          create: { profileId, cardId: reward, count: 1 },
          update: {},
        });
      }
      return unlocked;
    });
  }
}
