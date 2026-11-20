import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

/** Database access for the sessions of signed-in browsers. */
@Injectable()
export class SessionsRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Stores a session.
   *
   * @param profileId - Signed-in profile.
   * @param tokenHash - Hash of the cookie token.
   * @param expiresAt - When the session ends.
   * @returns The created row.
   */
  create(profileId: string, tokenHash: string, expiresAt: Date) {
    return this.prisma.session.create({ data: { profileId, tokenHash, expiresAt } });
  }

  /**
   * Finds a session that has not ended.
   *
   * @param tokenHash - Hash of the cookie token.
   * @param now - Current time.
   * @returns The session, or null.
   */
  findActive(tokenHash: string, now: Date) {
    return this.prisma.session.findFirst({ where: { tokenHash, expiresAt: { gt: now } } });
  }

  /**
   * Deletes the sessions of a profile that are over.
   *
   * @param profileId - Profile id.
   * @param now - Current time.
   */
  async deleteExpired(profileId: string, now: Date) {
    await this.prisma.session.deleteMany({ where: { profileId, expiresAt: { lte: now } } });
  }

  /**
   * Ends a session (sign out). Nothing happens when it does not exist.
   *
   * @param tokenHash - Hash of the cookie token.
   */
  async delete(tokenHash: string) {
    await this.prisma.session.deleteMany({ where: { tokenHash } });
  }
}
