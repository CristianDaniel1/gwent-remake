import type { AiDifficulty } from '@gwent/engine';
import type { CardMode } from '@gwent/shared';
import type { Language } from '@/shared/i18n';

export interface Settings {
  language: Language | null;
  notifications: boolean;
  sound: boolean;
  soundVolume: number;
  music: boolean;
  /** Track chosen for the music, or null to shuffle. */
  musicTrack: string | null;
  /** Music volume, from 0 to 1. */
  musicVolume: number;
  botDifficulty: AiDifficulty;
  mutators: string[];
  /** Cards the decks use against the computer: any card or the account's collection. */
  cardMode: CardMode;
}

export interface SettingsState extends Settings {
  /**
   * Changes the interface language.
   *
   * @param language - Language to use.
   */
  setLanguage(language: Language): void;
  /**
   * Updates one or more settings.
   *
   * @param patch - Settings to change.
   */
  update(patch: Partial<Omit<Settings, 'language'>>): void;
}

export type SavedSettings = Partial<Record<keyof Settings, unknown>>;
