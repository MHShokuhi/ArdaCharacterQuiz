import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Plugin } from 'vite';
import config, { normalizeSiteUrl } from '../vite.config';
import { isPlaceholderHost, isPlaceholderSiteUrl } from '../src/core/site';

type ViteConfig = { plugins?: unknown[]; test?: { testTimeout?: number } };

function buildConfig(): ViteConfig {
  if (typeof config !== 'function') throw new Error('vite config is not a factory');
  return config({ mode: 'test', command: 'build' }) as unknown as ViteConfig;
}

function plugin(name: string): Plugin {
  const plugins = (buildConfig().plugins ?? []).flat();
  const found = plugins.find((p) => (p as Plugin | null)?.name === name);
  if (!found) throw new Error(`plugin '${name}' not found`);
  return found as Plugin;
}

function renderIndexHtml(template: string): string {
  const hook = plugin('site-url').transformIndexHtml as unknown as {
    handler: (html: string) => string;
  };
  return hook.handler(template);
}

beforeEach(() => {
  vi.stubEnv('REQUIRE_SITE_URL', '');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('normalizeSiteUrl', () => {
  it('trims whitespace and trailing slashes', () => {
    expect(normalizeSiteUrl('  https://quiz.example.org/  ')).toBe('https://quiz.example.org');
  });

  it('keeps a path', () => {
    expect(normalizeSiteUrl('https://quiz.example.org/quiz/')).toBe('https://quiz.example.org/quiz');
  });

  it.each([
    'quiz.example.org',
    'ftp://quiz.example.org',
    'https://user:pass@quiz.example.org',
    'https://quiz.example.org/?a=1',
    'https://quiz.example.org/#top',
  ])('rejects %s', (value) => {
    expect(() => normalizeSiteUrl(value)).toThrow();
  });
});

describe('placeholder detection', () => {
  it('flags the .env.example value only', () => {
    expect(isPlaceholderSiteUrl('https://YOUR-DOMAIN.example/')).toBe(true);
    expect(isPlaceholderSiteUrl('  https://your-domain.example  ')).toBe(true);
    expect(isPlaceholderSiteUrl('https://quiz.example.org')).toBe(false);
  });

  it('flags reserved example hosts', () => {
    for (const host of ['example.com', 'sub.example.com', 'foo.example']) {
      expect(isPlaceholderHost(host)).toBe(true);
    }
    expect(isPlaceholderHost('quiz.example.org')).toBe(false);
    expect(isPlaceholderHost('example.org')).toBe(false);
  });
});

describe('site-url plugin', () => {
  it('substitutes the configured origin', () => {
    vi.stubEnv('VITE_SITE_URL', 'https://quiz.example.org/');
    expect(renderIndexHtml('<link rel="canonical" href="%VITE_SITE_URL%/x" />')).toBe(
      '<link rel="canonical" href="https://quiz.example.org/x" />',
    );
  });

  it('falls back to the default origin when unset', () => {
    vi.stubEnv('VITE_SITE_URL', '');
    expect(renderIndexHtml('%VITE_SITE_URL%/x')).toBe('https://quiz.example.com/x');
  });

  it('falls back when only the placeholder is configured', () => {
    vi.stubEnv('VITE_SITE_URL', 'https://YOUR-DOMAIN.example');
    expect(renderIndexHtml('%VITE_SITE_URL%/x')).toBe('https://quiz.example.com/x');
  });
});

describe('REQUIRE_SITE_URL', () => {
  it('throws for unset, placeholder or example.com origins', () => {
    vi.stubEnv('REQUIRE_SITE_URL', '1');
    for (const value of ['', 'https://YOUR-DOMAIN.example', 'https://example.com']) {
      vi.stubEnv('VITE_SITE_URL', value);
      expect(() => buildConfig()).toThrow(/VITE_SITE_URL/);
    }
  });

  it('accepts a real origin', () => {
    vi.stubEnv('REQUIRE_SITE_URL', '1');
    vi.stubEnv('VITE_SITE_URL', 'https://quiz.example.org');
    expect(() => buildConfig()).not.toThrow();
  });
});

describe('preload-fonts plugin', () => {
  it('injects font preloads into the emitted index.html', () => {
    const generate = plugin('preload-fonts').generateBundle as unknown as (
      options: object,
      bundle: Record<string, { type: string; source: string; fileName: string }>,
    ) => void;
    const bundle = {
      'index.html': { type: 'asset', source: '<html><head></head></html>', fileName: 'index.html' },
      'assets/font.woff2': { type: 'asset', source: '', fileName: 'assets/font.woff2' },
    };
    generate({}, bundle);
    expect(bundle['index.html']!.source).toContain(
      '<link rel="preload" href="./assets/font.woff2" as="font" type="font/woff2" crossorigin />',
    );
  });
});
