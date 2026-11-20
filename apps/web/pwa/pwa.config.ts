import type { VitePWAOptions } from 'vite-plugin-pwa';

/** Days a cached image, sound or font is kept before it is fetched again. */
const ASSET_CACHE_DAYS = 60;
const ASSET_CACHE_SECONDS = ASSET_CACHE_DAYS * 24 * 60 * 60;

/**
 * Installable app with an offline shell: code, styles and icons are cached on install; card
 * images, sounds and fonts (about 36 MB) are cached the first time they are used.
 */
export const PWA_OPTIONS: Partial<VitePWAOptions> = {
  registerType: 'prompt',
  injectRegister: false,
  manifest: {
    name: 'Gwent Remake',
    short_name: 'Gwent',
    description: 'O jogo de cartas de The Witcher 3 no navegador.',
    lang: 'pt-BR',
    start_url: '/',
    scope: '/',
    display: 'fullscreen',
    orientation: 'landscape',
    background_color: '#1b1b1b',
    theme_color: '#1b1b1b',
    icons: [
      { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
      { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
      { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  },
  workbox: {
    globPatterns: ['**/*.{js,css,html}', '*.{svg,png}'],
    navigateFallback: 'index.html',
    navigateFallbackDenylist: [/^\/api\//, /^\/socket\.io\//],
    runtimeCaching: [
      {
        urlPattern: /\/assets\/(?:img|svg)\/.+\.(?:jpg|png|svg)$/,
        handler: 'CacheFirst',
        options: {
          cacheName: 'gwent-images',
          expiration: { maxEntries: 1000, maxAgeSeconds: ASSET_CACHE_SECONDS },
          cacheableResponse: { statuses: [200] },
        },
      },
      {
        urlPattern: /\/assets\/sfx\/.+\.mp3$/,
        handler: 'CacheFirst',
        options: {
          cacheName: 'gwent-sounds',
          expiration: { maxEntries: 100, maxAgeSeconds: ASSET_CACHE_SECONDS },
          cacheableResponse: { statuses: [200] },
        },
      },
      {
        urlPattern: /\.woff2?$/,
        handler: 'CacheFirst',
        options: {
          cacheName: 'gwent-fonts',
          expiration: { maxEntries: 60, maxAgeSeconds: ASSET_CACHE_SECONDS },
          cacheableResponse: { statuses: [200] },
        },
      },
    ],
  },
};
