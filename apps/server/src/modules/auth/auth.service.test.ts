import { UnauthorizedException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { Profile } from '@gwent/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PROFILE_ID, TEST_PASSWORD } from '../../../test/constants/test.constants';
import type { NewAccount } from '../profiles/interfaces/profile.interfaces';
import { ProfilesService } from '../profiles/profiles.service';
import { AuthService } from './auth.service';
import { AUTH_CLOCK, SESSION_MS } from './constants/auth.constants';
import { hashSessionToken } from './helpers/session-token';
import { SessionsRepository } from './sessions.repository';

const NOW = new Date('2026-11-20T12:00:00Z');

interface StoredSession {
  profileId: string;
  tokenHash: string;
  expiresAt: Date;
}

/** Sessions kept in memory, with the same answers as the repository. */
class FakeSessions {
  readonly rows: StoredSession[] = [];

  create(profileId: string, tokenHash: string, expiresAt: Date) {
    this.rows.push({ profileId, tokenHash, expiresAt });
    return Promise.resolve(this.rows.at(-1));
  }

  findActive(tokenHash: string, now: Date) {
    const found = this.rows.find((row) => row.tokenHash === tokenHash && row.expiresAt > now);
    return Promise.resolve(found ?? null);
  }

  deleteExpired(profileId: string, now: Date) {
    const active = this.rows.filter((row) => row.profileId !== profileId || row.expiresAt > now);
    this.rows.splice(0, this.rows.length, ...active);
    return Promise.resolve();
  }

  delete(tokenHash: string) {
    this.rows.splice(
      0,
      this.rows.length,
      ...this.rows.filter((row) => row.tokenHash !== tokenHash),
    );
    return Promise.resolve();
  }
}

/** Accounts kept in memory: only what signing in needs. */
class FakeProfiles {
  readonly accounts: (Profile & { passwordHash: string })[] = [];

  createAccount(account: NewAccount) {
    const profile: Profile = {
      id: PROFILE_ID,
      name: account.name,
      username: account.username,
      createdAt: NOW.toISOString(),
    };
    this.accounts.push({ ...profile, passwordHash: account.passwordHash });
    return Promise.resolve(profile);
  }

  findLogin(username: string) {
    const account = this.accounts.find((stored) => stored.username === username);
    if (!account) return Promise.resolve(null);
    const { passwordHash, ...profile } = account;
    return Promise.resolve({ profile, passwordHash });
  }

  find(id: string) {
    const account = this.accounts.find((stored) => stored.id === id);
    if (!account) return Promise.resolve(null);
    const { id: accountId, name, username, createdAt } = account;
    return Promise.resolve({ id: accountId, name, username, createdAt });
  }
}

describe('AuthService', () => {
  let service: AuthService;
  let sessions: FakeSessions;
  let profiles: FakeProfiles;
  const clock = { now: vi.fn(() => NOW) };

  beforeEach(async () => {
    sessions = new FakeSessions();
    profiles = new FakeProfiles();
    clock.now.mockReturnValue(NOW);
    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: SessionsRepository, useValue: sessions },
        { provide: ProfilesService, useValue: profiles },
        { provide: AUTH_CLOCK, useValue: clock },
      ],
    }).compile();
    service = moduleRef.get(AuthService);
  });

  const register = () => service.register({ username: 'Geralt', password: TEST_PASSWORD });

  describe('register', () => {
    it('stores a lowercase username and a password hash, never the password', async () => {
      await register();
      const [account] = profiles.accounts;
      expect(account).toMatchObject({ name: 'Geralt', username: 'geralt' });
      expect(account?.passwordHash).toMatch(/^\$argon2id\$/);
      expect(account?.passwordHash).not.toContain(TEST_PASSWORD);
    });

    it('opens a session of 30 days and stores only the hash of its token', async () => {
      const { session } = await register();
      expect(session.expiresAt).toEqual(new Date(NOW.getTime() + SESSION_MS));
      expect(sessions.rows).toEqual([
        expect.objectContaining({ tokenHash: hashSessionToken(session.token) }),
      ]);
      expect(JSON.stringify(sessions.rows)).not.toContain(session.token);
    });
  });

  describe('login', () => {
    it('signs in with the right password, whatever the casing of the username', async () => {
      await register();
      const signedIn = await service.login({ username: 'GERALT', password: TEST_PASSWORD });
      expect(signedIn.profile.username).toBe('geralt');
      expect(sessions.rows).toHaveLength(2);
    });

    it.each([
      ['a wrong password', 'Geralt', 'not-the-password'],
      ['an unknown username', 'Lambert', TEST_PASSWORD],
    ])('refuses %s with the same error', async (_, username, password) => {
      await register();
      const signingIn = service.login({ username, password });
      await expect(signingIn).rejects.toThrow(UnauthorizedException);
      await expect(signingIn).rejects.toThrow('Invalid username or password');
    });
  });

  describe('profileForToken', () => {
    it('finds the account of a session', async () => {
      const { profile, session } = await register();
      const found = await service.profileForToken(session.token);
      expect(found).toEqual(profile);
    });

    it('ignores a session that is over', async () => {
      const { session } = await register();
      clock.now.mockReturnValue(new Date(NOW.getTime() + SESSION_MS + 1));
      const found = await service.profileForToken(session.token);
      expect(found).toBeNull();
    });

    it.each([undefined, 'unknown-token'])('finds nobody for the token %s', async (token) => {
      await register();
      const found = await service.profileForToken(token);
      expect(found).toBeNull();
    });
  });

  it('deletes the sessions that are over when the account signs in again', async () => {
    await register();
    clock.now.mockReturnValue(new Date(NOW.getTime() + SESSION_MS + 1));
    await service.login({ username: 'Geralt', password: TEST_PASSWORD });
    expect(sessions.rows).toHaveLength(1);
  });

  it('tells the listeners which session signed out', async () => {
    const { session } = await register();
    const listener = vi.fn<(tokenHash: string) => void>();
    service.onLogout(listener);
    await service.logout(session.token);
    expect(listener).toHaveBeenCalledWith(hashSessionToken(session.token));
  });

  it('ends the session on logout', async () => {
    const { session } = await register();
    await service.logout(session.token);
    const found = await service.profileForToken(session.token);
    expect(found).toBeNull();
  });
});
