import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import type { Login, Profile, Register } from '@gwent/shared';
import { hash, verify } from '@node-rs/argon2';
import { ProfilesService } from '../profiles/profiles.service';
import { AUTH_CLOCK, INVALID_CREDENTIALS_MESSAGE, SESSION_MS } from './constants/auth.constants';
import { createSessionToken, hashSessionToken } from './helpers/session-token';
import type { AuthClock, SessionGrant, SignedIn } from './interfaces/auth.interfaces';
import { SessionsRepository } from './sessions.repository';

/** Accounts and sessions: create an account, sign in and out, and find who a session belongs to. */
@Injectable()
export class AuthService {
  private dummyHash?: Promise<string>;
  private readonly logoutListeners = new Set<(tokenHash: string) => void>();

  constructor(
    private readonly profiles: ProfilesService,
    private readonly sessions: SessionsRepository,
    @Inject(AUTH_CLOCK) private readonly clock: AuthClock,
  ) {}

  /**
   * Creates an account and signs it in.
   *
   * @param input - Username, password and an optional profile from before accounts to keep.
   * @returns The new account and its session.
   * @throws ConflictException - When the username is taken.
   */
  async register({ username, password, claimProfileId }: Register): Promise<SignedIn> {
    const passwordHash = await hash(password);
    const account = { name: username, username: username.toLowerCase(), passwordHash };
    const profile = await this.profiles.createAccount(account, claimProfileId);
    const session = await this.openSession(profile.id);
    return { profile, session };
  }

  /**
   * Signs in with a username and password.
   *
   * @param input - Username and password.
   * @returns The account and its new session.
   * @throws UnauthorizedException - When the username or the password is wrong.
   */
  async login({ username, password }: Login): Promise<SignedIn> {
    const record = await this.profiles.findLogin(username.toLowerCase());
    const dummyHash = await this.getDummyHash();
    const matches = await verify(record?.passwordHash ?? dummyHash, password);
    if (!record || !matches) throw new UnauthorizedException(INVALID_CREDENTIALS_MESSAGE);
    const session = await this.openSession(record.profile.id);
    return { profile: record.profile, session };
  }

  /**
   * Ends a session. Nothing happens for an unknown token.
   *
   * @param token - Token from the cookie.
   */
  async logout(token: string | undefined): Promise<void> {
    if (!token) return;
    const tokenHash = hashSessionToken(token);
    await this.sessions.delete(tokenHash);
    for (const listener of this.logoutListeners) listener(tokenHash);
  }

  /**
   * Calls a function whenever a session ends with a sign-out (e.g. to forget it on open sockets).
   *
   * @param listener - Receives the hash of the token of the session that ended.
   */
  onLogout(listener: (tokenHash: string) => void): void {
    this.logoutListeners.add(listener);
  }

  /**
   * Finds the account of a session.
   *
   * @param token - Token from the cookie.
   * @returns The profile, or null when the session is missing or over.
   */
  async profileForToken(token: string | undefined): Promise<Profile | null> {
    if (!token) return null;
    const session = await this.sessions.findActive(hashSessionToken(token), this.clock.now());
    if (!session) return null;
    return this.profiles.find(session.profileId);
  }

  private async openSession(profileId: string): Promise<SessionGrant> {
    const { token, tokenHash } = createSessionToken();
    const now = this.clock.now();
    const expiresAt = new Date(now.getTime() + SESSION_MS);
    await this.sessions.deleteExpired(profileId, now);
    await this.sessions.create(profileId, tokenHash, expiresAt);
    return { token, expiresAt };
  }

  /** Hash checked when the username does not exist, so the answer takes as long as a real one. */
  private getDummyHash(): Promise<string> {
    this.dummyHash ??= hash('not-a-real-password');
    return this.dummyHash;
  }
}
