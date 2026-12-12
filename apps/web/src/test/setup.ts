import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { apiServer } from './msw';
import { bootSettings } from '@/features/settings';
import i18n from '@/shared/i18n';

// Loaded up front so animations do not wait on the lazy chunk in tests
await import('@/app/motion-features');
await bootSettings();
await i18n.changeLanguage('pt-BR');

window.HTMLMediaElement.prototype.play = () => Promise.resolve();
window.HTMLMediaElement.prototype.pause = () => {};

beforeAll(() => apiServer.listen({ onUnhandledFrame: 'error' }));
afterEach(() => {
  cleanup();
  apiServer.resetHandlers();
});
afterAll(() => apiServer.close());
