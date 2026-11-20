import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { Profile } from '@gwent/shared';
import { Prisma } from '../../generated/prisma/client';
import { toProfile } from './helpers/profile.mappers';
import type { LoginRecord, NewAccount } from './interfaces/profile.interfaces';
import { ProfilesRepository } from './profiles.repository';

/** Player accounts: create (or claim an old profile), find for signing in and check existence. */
@Injectable()
export class ProfilesService {
  constructor(private readonly profiles: ProfilesRepository) {}

  /**
   * Creates an account. A profile from before accounts, when given and still unclaimed, becomes
   * the account and keeps its decks and history.
   *
   * @param account - Name, username and password hash.
   * @param claimProfileId - Profile from before accounts kept by the browser.
   * @returns The account's profile.
   * @throws ConflictException - When the username is taken.
   */
  async createAccount(account: NewAccount, claimProfileId?: string): Promise<Profile> {
    try {
      const row = await this.saveAccount(account, claimProfileId);
      if (!row) throw new NotFoundException('Profile not found');
      return toProfile(row);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Username already taken');
      }
      throw error;
    }
  }

  private async saveAccount(account: NewAccount, claimProfileId?: string) {
    if (claimProfileId) {
      const claimed = await this.profiles.claim(claimProfileId, account);
      if (claimed) return this.profiles.findById(claimProfileId);
    }
    return this.profiles.createAccount(account);
  }

  /**
   * Finds an account by its login name.
   *
   * @param username - Login name in lowercase.
   * @returns The profile and its password hash, or null.
   */
  async findLogin(username: string): Promise<LoginRecord | null> {
    const row = await this.profiles.findByUsername(username);
    if (!row?.passwordHash) return null;
    return { profile: toProfile(row), passwordHash: row.passwordHash };
  }

  /**
   * Finds a profile.
   *
   * @param id - Profile id.
   * @returns The profile, or null.
   */
  async find(id: string): Promise<Profile | null> {
    const row = await this.profiles.findById(id);
    return row ? toProfile(row) : null;
  }

  /**
   * Tells whether a profile exists.
   *
   * @param id - Profile id.
   * @returns True when the profile exists.
   */
  async exists(id: string): Promise<boolean> {
    const row = await this.profiles.findById(id);
    return !!row;
  }

  /**
   * Fails when a profile does not exist.
   *
   * @param id - Profile id.
   * @throws NotFoundException - When the profile does not exist.
   */
  async ensureExists(id: string): Promise<void> {
    const profileExists = await this.exists(id);
    if (!profileExists) throw new NotFoundException('Profile not found');
  }
}
