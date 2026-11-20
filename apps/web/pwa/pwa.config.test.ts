import { describe, expect, it } from 'vitest';
import { PWA_OPTIONS } from './pwa.config.ts';

const cacheFor = (path: string) =>
  PWA_OPTIONS.workbox?.runtimeCaching?.find(
    (rule) => rule.urlPattern instanceof RegExp && rule.urlPattern.test(path),
  )?.options?.cacheName;

describe('PWA cache rules', () => {
  it.each([
    ['/assets/img/lg/geralt.jpg', 'gwent-images'],
    ['/assets/img/icons/power.png', 'gwent-images'],
    ['/assets/svg/exit.svg', 'gwent-images'],
    ['/assets/sfx/horn.mp3', 'gwent-sounds'],
    ['/assets/cinzel-latin-400.woff2', 'gwent-fonts'],
  ])('caches %s when it is first used, in %s', (path, cacheName) => {
    expect(cacheFor(path)).toBe(cacheName);
  });

  it('installs only the code, the styles and the app icons', () => {
    expect(PWA_OPTIONS.workbox?.globPatterns).toEqual(['**/*.{js,css,html}', '*.{svg,png}']);
  });

  it('never serves the app shell for the API or the socket', () => {
    const denied = PWA_OPTIONS.workbox?.navigateFallbackDenylist ?? [];
    expect(denied.some((pattern) => pattern.test('/api/health'))).toBe(true);
    expect(denied.some((pattern) => pattern.test('/socket.io/'))).toBe(true);
  });
});
