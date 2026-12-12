/** Translation key of the message for each HTTP status of a failed sign-in or sign-up. */
export const ACCOUNT_ERROR_KEYS: Readonly<Record<number, string>> = {
  400: 'account.errors.invalidData',
  401: 'account.errors.invalidCredentials',
  409: 'account.errors.usernameTaken',
  429: 'account.errors.tooManyAttempts',
};
