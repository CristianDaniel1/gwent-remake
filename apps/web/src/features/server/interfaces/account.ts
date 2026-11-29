/** What the account form does: sign in to an account or create one. */
export type AccountMode = 'login' | 'register';

/** A rule a new username or password must follow, and whether the typed value follows it. */
export interface AccountRule {
  key: 'username' | 'password';
  isMet: boolean;
}
