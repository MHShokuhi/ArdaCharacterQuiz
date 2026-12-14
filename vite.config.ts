import { copyFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

const DEFAULT_SITE_URL = 'https://quiz.example.com';
const PLACEHOLDER_SITE_URL = 'https://YOUR-DOMAIN.example';

function isPlaceholderSiteUrl(value: string): boolean {
  return value.trim().replace(/\/+$/, '').toLowerCase() === PLACEHOLDER_SITE_URL.toLowerCase();
}

function normalizeSiteUrl(raw: string): string {
  const value = raw.trim();
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`VITE_SITE_URL must be an absolute http(s) URL, got '${value}'`);
  }
  if ((url.protocol !== 'http:' && url.protocol !== 'https:') || !url.hostname) {
    throw new Error(`VITE_SITE_URL must be an absolute http(s) URL, got '${value}'`);
  }
  if (url.username || url.password) throw new Error('VITE_SITE_URL must not contain credentials');
  if (url.search || url.hash || /[?#]/.test(value))
    throw new Error('VITE_SITE_URL must not contain a query or fragment');
  return url.toString().replace(/\/+$/, '');
}

export default defineConfig(({ mode }) => {
  // VITE_SITE_URL is optional locally: fall back to the project's published
  // origin so a plain `npm run build` never ships literal %VITE_SITE_URL%.
  // Publishing workflows set the real origin; production falls back to https://quiz.example.com.
  const env = loadEnv(mode, process.cwd(), '');
  // An explicit environment value wins over .env, so CI can force or clear it.
  const configured = (process.env.VITE_SITE_URL ?? env.VITE_SITE_URL ?? '').trim();
  // An untouched .env.example copy still holds the placeholder; treat it as unset.
  const real = configured && !isPlaceholderSiteUrl(configured) ? configured : '';
  const site = normalizeSiteUrl(real || DEFAULT_SITE_URL);
  // Publishing builds must not ship placeholder SEO. Local builds keep the fallback.
  const requireSiteUrl = process.env.REQUIRE_SITE_URL === '1' || env.REQUIRE_SITE_URL === '1';
  const host = new URL(site).hostname;
  const placeholderHost = host.endsWith('.example') || host === 'example.com' || host.endsWith('.example.com');
  if (requireSiteUrl && (!real || placeholderHost)) {
    throw new Error(`VITE_SITE_URL must be the real published origin for this build (got '${configured || 'unset'}')`);
  }

  return {
    base: './',
    plugins: [
      {
        name: 'site-url',
        transformIndexHtml: {
          order: 'pre',
          handler: (html) => html.replace(/%VITE_SITE_URL%/g, () => site),
        },
      },
      {
        name: 'copy-licenses',
        apply: 'build',
        closeBundle() {
          const out = resolve(process.cwd(), 'dist');
          copyFileSync(resolve(process.cwd(), 'LICENSE'), resolve(out, 'LICENSE'));
          copyFileSync(resolve(process.cwd(), 'src/fonts/OFL.txt'), resolve(out, 'OFL.txt'));
        },
      },
      {
        name: 'preload-fonts',
        apply: 'build',
        enforce: 'post',
        generateBundle(_options, bundle) {
          const index = bundle['index.html'];
          if (!index || index.type !== 'asset') return;
          const links = Object.keys(bundle)
            .filter((file) => file.endsWith('.woff2'))
            .map((file) => `<link rel="preload" href="./${file}" as="font" type="font/woff2" crossorigin />`)
            .join('\n    ');
          if (links) index.source = String(index.source).replace('</head>', `  ${links}\n  </head>`);
        },
      },
    ],
    build: {
      outDir: 'dist',
      sourcemap: true,
      target: 'es2022',
    },
    test: {
      globals: true,
      environment: 'node',
      include: ['tests/**/*.test.ts'],
    },
  };
});
