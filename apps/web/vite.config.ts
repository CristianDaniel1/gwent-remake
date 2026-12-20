/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url';
import babel from '@rolldown/plugin-babel';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, loadEnv, type HtmlTagDescriptor, type Plugin } from 'vite';

const DEMO_MODE = 'demo';
const SHARE_IMAGE = { path: '/og-image.jpg', width: '1920', height: '1080' };
const DEMO_DESCRIPTION =
  'Demo jogável do Gwent Remake, o jogo de cartas de The Witcher 3 no navegador: partidas contra o computador em três dificuldades, campanha e desafio diário, sem cadastro.';
const DEMO_SHARE_DESCRIPTION =
  'Demo jogável no navegador: contra o computador, campanha e desafio diário, sem cadastro.';

interface SeoOptions {
  siteUrl: string | undefined;
  isDemo: boolean;
}

const readSiteUrl = (mode: string): string | undefined => {
  const { VITE_SITE_URL } = loadEnv(mode, process.cwd(), 'VITE_');
  const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const siteUrl = VITE_SITE_URL || (vercelDomain && `https://${vercelDomain}`);
  return siteUrl ? siteUrl.replace(/\/+$/, '') : undefined;
};

const metaTag = (attrs: Record<string, string>): HtmlTagDescriptor => ({
  tag: 'meta',
  attrs,
  injectTo: 'head',
});

const siteTags = (siteUrl: string): HtmlTagDescriptor[] => [
  { tag: 'link', attrs: { rel: 'canonical', href: `${siteUrl}/` }, injectTo: 'head' },
  metaTag({ property: 'og:url', content: `${siteUrl}/` }),
  metaTag({ property: 'og:image', content: `${siteUrl}${SHARE_IMAGE.path}` }),
  metaTag({ property: 'og:image:width', content: SHARE_IMAGE.width }),
  metaTag({ property: 'og:image:height', content: SHARE_IMAGE.height }),
  metaTag({ name: 'twitter:image', content: `${siteUrl}${SHARE_IMAGE.path}` }),
];

const replaceContent = (html: string, attribute: string, content: string) =>
  html.replace(new RegExp(`(<meta\\s+${attribute}\\s+content=")[^"]*`), `$1${content}`);

const describeDemo = (html: string) => {
  const described = replaceContent(html, 'name="description"', DEMO_DESCRIPTION);
  return replaceContent(described, 'property="og:description"', DEMO_SHARE_DESCRIPTION);
};

const seo = ({ siteUrl, isDemo }: SeoOptions): Plugin => ({
  name: 'gwent-seo',
  transformIndexHtml: (html) => ({
    html: isDemo ? describeDemo(html) : html,
    tags: siteUrl ? siteTags(siteUrl) : [],
  }),
});

export default defineConfig(({ mode }) => ({
  // React Compiler memoizes components and hooks, so code does not need manual useMemo/useCallback
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
    seo({ siteUrl: readSiteUrl(mode), isDemo: mode === DEMO_MODE }),
  ],
  // In dev, /api and Socket.IO go to the Nest server (pnpm dev:server)
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
      '/socket.io': { target: 'http://localhost:3000', ws: true },
    },
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
}));
