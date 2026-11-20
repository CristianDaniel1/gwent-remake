import { reportError } from '@/shared/lib/report-error';
import { LEGACY_PROFILE_KEY } from '../constants/account';

/**
 * Reads the id of the profile from before accounts saved in this browser.
 *
 * @returns The profile id, or undefined when there is none.
 */
export const readLegacyProfileId = (): string | undefined => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(LEGACY_PROFILE_KEY) ?? 'null');
    const id = (saved as { state?: { profile?: { id?: unknown } } } | null)?.state?.profile?.id;
    return typeof id === 'string' ? id : undefined;
  } catch (error) {
    reportError('account: read old profile', error);
    return undefined;
  }
};

/** Forgets the profile from before accounts once an account took it over. */
export const forgetLegacyProfile = () => {
  try {
    localStorage.removeItem(LEGACY_PROFILE_KEY);
  } catch (error) {
    reportError('account: forget old profile', error);
  }
};
