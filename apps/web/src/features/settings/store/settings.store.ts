import { AI_DIFFICULTIES } from '@gwent/engine';
import { CARD_MODES } from '@gwent/shared';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { sfx } from '@/shared/audio/audio-manager';
import i18n, { initI18n, isLanguage, type Language } from '@/shared/i18n';
import { isOneOf, isRecord } from '@/shared/lib/guards';
import { reportError } from '@/shared/lib/report-error';
import type { SavedSettings, Settings, SettingsState } from '../interfaces/settings';
import { DEFAULT_SETTINGS } from '../constants/settings';
import { isMusicTrackId } from '../lib/music-queue';

const savedBoolean = (saved: SavedSettings, key: 'notifications' | 'sound' | 'music'): boolean => {
  const value = saved[key];
  return typeof value === 'boolean' ? value : DEFAULT_SETTINGS[key];
};

const savedVolume = (saved: SavedSettings, key: 'soundVolume' | 'musicVolume'): number => {
  const value = saved[key];
  const isValid = typeof value === 'number' && value >= 0 && value <= 1;
  return isValid ? value : DEFAULT_SETTINGS[key];
};

const sanitize = (persisted: unknown): Settings => {
  const saved: SavedSettings = isRecord(persisted) ? persisted : {};
  return {
    language: isLanguage(saved.language) ? saved.language : null,
    notifications: savedBoolean(saved, 'notifications'),
    sound: savedBoolean(saved, 'sound'),
    soundVolume: savedVolume(saved, 'soundVolume'),
    music: savedBoolean(saved, 'music'),
    musicTrack: isMusicTrackId(saved.musicTrack) ? saved.musicTrack : DEFAULT_SETTINGS.musicTrack,
    musicVolume: savedVolume(saved, 'musicVolume'),
    botDifficulty: isOneOf(AI_DIFFICULTIES, saved.botDifficulty)
      ? saved.botDifficulty
      : DEFAULT_SETTINGS.botDifficulty,
    // Ids are checked against the engine when a match starts, to keep the engine out of the boot
    mutators: Array.isArray(saved.mutators)
      ? [...new Set(saved.mutators.filter((id): id is string => typeof id === 'string'))]
      : DEFAULT_SETTINGS.mutators,
    cardMode: isOneOf(CARD_MODES, saved.cardMode) ? saved.cardMode : DEFAULT_SETTINGS.cardMode,
  };
};

/** Store of the user settings, persisted in the browser. */
export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      setLanguage: (language) => set({ language }),
      update: (patch) => set(patch),
    }),
    {
      name: 'gwent:settings',
      version: 2,
      storage: createJSONStorage(() => localStorage),
      partialize: ({
        language,
        notifications,
        sound,
        soundVolume,
        music,
        musicTrack,
        musicVolume,
        botDifficulty,
        mutators,
        cardMode,
      }) => ({
        language,
        notifications,
        sound,
        soundVolume,
        music,
        musicTrack,
        musicVolume,
        botDifficulty,
        mutators,
        cardMode,
      }),
      merge: (persisted, current) => ({ ...current, ...sanitize(persisted) }),
      migrate: (persisted) => sanitize(persisted),
    },
  ),
);

const changeLanguage = async (language: Language) => {
  try {
    await i18n.changeLanguage(language);
  } catch (error) {
    reportError('settings: change language', error);
  }
};

const applySettings = (state: Settings, previous?: Settings) => {
  if (state.language && i18n.language !== state.language) void changeLanguage(state.language);
  const soundChanged =
    !previous || state.sound !== previous.sound || state.soundVolume !== previous.soundVolume;
  if (soundChanged) sfx.configure({ enabled: state.sound, volume: state.soundVolume });
};

const syncDocumentLanguage = (language: string) => {
  document.documentElement.lang = language;
};

/**
 * Loads the translations of the saved language, applies the saved settings and keeps them applied
 * as they change.
 *
 * @returns Resolves once the interface can be shown in the right language.
 */
export const bootSettings = async (): Promise<void> => {
  await initI18n(useSettingsStore.getState().language);
  i18n.on('languageChanged', syncDocumentLanguage);
  syncDocumentLanguage(i18n.language);
  applySettings(useSettingsStore.getState());
  useSettingsStore.subscribe(applySettings);
};
