import type { Profile } from '@gwent/shared';

/** Data of a new account. */
export interface NewAccount {
  /** Name shown to other players (the username as typed). */
  name: string;
  /** Login name in lowercase. */
  username: string;
  passwordHash: string;
}

/** What signing in needs: the profile and its password hash. */
export interface LoginRecord {
  profile: Profile;
  passwordHash: string;
}
