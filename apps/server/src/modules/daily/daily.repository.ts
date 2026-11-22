import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { DAILY_RANKING_SELECT } from './constants/daily.constants';
import type { NewDailyEntry } from './interfaces/daily.interfaces';

/** Database access for the daily challenge ranking. */
@Injectable()
export class DailyRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Saves a won challenge, keeping only the best score of the profile on that day. One statement,
   * so two entries sent at the same time cannot overwrite a better one.
   *
   * @param entry - Profile, day, score, rounds, actions and facts.
   * @returns True when this is the profile's first win of the day.
   */
  async saveBest(entry: NewDailyEntry): Promise<boolean> {
    const rounds = JSON.stringify(entry.rounds);
    const actions = JSON.stringify(entry.actions);
    const facts = JSON.stringify(entry.facts);
    const saved = await this.prisma.$queryRaw<{ inserted: boolean }[]>`
      INSERT INTO "DailyEntry" ("id", "profileId", "date", "score", "rounds", "actions", "facts", "updatedAt")
      VALUES (${randomUUID()}::uuid, ${entry.profileId}::uuid, ${entry.date}, ${entry.score},
              ${rounds}::jsonb, ${actions}::jsonb, ${facts}::jsonb, NOW())
      ON CONFLICT ("profileId", "date") DO UPDATE
        SET "score" = EXCLUDED."score", "rounds" = EXCLUDED."rounds",
            "actions" = EXCLUDED."actions", "facts" = EXCLUDED."facts",
            "updatedAt" = NOW()
        WHERE "DailyEntry"."score" < EXCLUDED."score"
      RETURNING (xmax = 0) AS "inserted"`;
    return saved[0]?.inserted === true;
  }

  /**
   * Records the card the first win of a day gave.
   *
   * @param profileId - Profile id.
   * @param date - Challenge day.
   * @param reward - Card given.
   */
  async setReward(profileId: string, date: string, reward: number) {
    await this.prisma.dailyEntry.update({
      where: { profileId_date: { profileId, date } },
      data: { reward },
    });
  }

  /**
   * Lists the best entries of a day: highest score first, the earliest one first on a tie.
   *
   * @param date - Challenge day.
   * @param take - Maximum number of entries.
   * @returns The ranking rows.
   */
  listTop(date: string, take: number) {
    return this.prisma.dailyEntry.findMany({
      where: { date },
      orderBy: [{ score: 'desc' }, { updatedAt: 'asc' }],
      take,
      select: DAILY_RANKING_SELECT,
    });
  }

  findEntry(profileId: string, date: string) {
    return this.prisma.dailyEntry.findUnique({
      where: { profileId_date: { profileId, date } },
      select: DAILY_RANKING_SELECT,
    });
  }

  /**
   * Counts the entries of a day ranked above a score.
   *
   * @param date - Challenge day.
   * @param score - Score to compare.
   * @param updatedAt - When that score was reached (earlier wins a tie).
   * @returns How many entries are ahead.
   */
  countAhead(date: string, score: number, updatedAt: Date) {
    return this.prisma.dailyEntry.count({
      where: {
        date,
        OR: [{ score: { gt: score } }, { score, updatedAt: { lt: updatedAt } }],
      },
    });
  }
}
