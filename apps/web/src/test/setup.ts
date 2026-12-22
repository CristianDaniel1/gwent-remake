import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, vi } from 'vitest';
import { apiServer } from './msw';
import { bootSettings, useSettingsStore } from '@/features/settings';
import i18n from '@/shared/i18n';

await import('@/app/motion-features');
await bootSettings();
await i18n.changeLanguage('pt-BR');

window.HTMLMediaElement.prototype.play = () => Promise.resolve();
window.HTMLMediaElement.prototype.pause = () => {};

const initialSettings = useSettingsStore.getState();

beforeAll(() => apiServer.listen({ onUnhandledFrame: 'error' }));
afterEach(() => {
  cleanup();
  apiServer.resetHandlers();
  useSettingsStore.setState(initialSettings, true);
  localStorage.clear();
  sessionStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
afterAll(() => apiServer.close());
