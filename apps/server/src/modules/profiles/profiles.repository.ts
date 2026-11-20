import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import type { NewAccount } from './interfaces/profile.interfaces';

/** Database access for profiles. */
@Injectable()
export class ProfilesRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Inserts an account.
   *
   * @param account - Name, username and password hash.
   * @returns The created row.
   */
  createAccount(account: NewAccount) {
    return this.prisma.profile.create({ data: account });
  }

  /**
   * Turns a profile from before accounts into an account, only while it has no username.
   *
   * @param id - Profile id.
   * @param account - Name, username and password hash.
   * @returns How many profiles changed (0 or 1).
   */
  async claim(id: string, account: NewAccount): Promise<number> {
    const { count } = await this.prisma.profile.updateMany({
      where: { id, username: null },
      data: account,
    });
    return count;
  }

  findById(id: string) {
    return this.prisma.profile.findUnique({ where: { id } });
  }

  findByUsername(username: string) {
    return this.prisma.profile.findUnique({ where: { username } });
  }
}
