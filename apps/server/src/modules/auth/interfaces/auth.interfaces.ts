import type { Profile } from '@gwent/shared';
import type { Request } from 'express';

/** Current time, injected so tests can control session expiry. */
export interface AuthClock {
  now(): Date;
}

/** Session given to a browser: the token goes in the cookie, only its hash is stored. */
export interface SessionGrant {
  token: string;
  expiresAt: Date;
}

/** Signed-in player and the session the browser keeps. */
export interface SignedIn {
  profile: Profile;
  session: SessionGrant;
}

/** Request after the session guard: the signed-in profile, when there is one. */
export interface SessionRequest extends Request {
  profile?: Profile;
}
