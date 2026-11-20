import { ApiRequestError } from '@/shared/api/http';
import { ACCOUNT_ERROR_KEYS } from '../data/account-errors';

/**
 * Finds the message of a failed sign-in or sign-up.
 *
 * @param error - Error of the request.
 * @returns The translation key of the message.
 */
export const accountErrorKey = (error: unknown): string =>
  (error instanceof ApiRequestError && ACCOUNT_ERROR_KEYS[error.status]) || 'server.error';
