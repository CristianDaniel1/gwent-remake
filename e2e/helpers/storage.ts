import type { Page } from '@playwright/test';
import { SETTINGS_STORAGE_KEY, SETTINGS_STORE_VERSION } from '../constants/e2e.constants';

/** Settings a test can start with (a subset of the app's settings store). */
export interface SeedSettings {
  botDifficulty?: 'easy' | 'normal' | 'hard';
  mutators?: string[];
  sound?: boolean;
  language?: string;
}

/** A localStorage entry. */
interface StoredEntry {
  name: string;
  value: string;
}

/**
 * Builds the persisted entry of the settings store, with the sound off unless a test asks for it.
 *
 * @param settings - Settings to store.
 * @returns The localStorage entry.
 */
export const storedSettings = (settings: SeedSettings): StoredEntry => ({
  name: SETTINGS_STORAGE_KEY,
  value: JSON.stringify({ state: { sound: false, ...settings }, version: SETTINGS_STORE_VERSION }),
});

/**
 * Stores settings before the app loads, as if the player had chosen them earlier.
 *
 * @param page - Page that will open the app.
 * @param settings - Settings to store.
 */
export const seedSettings = async (page: Page, settings: SeedSettings) => {
  await page.addInitScript(
    ({ name, value }) => localStorage.setItem(name, value),
    storedSettings(settings),
  );
};
