// Generate public/robots.txt + public/sitemap.xml with absolute site URL.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadEnv } from 'vite';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = join(__dirname, '..');
const PLACEHOLDER_SITE = 'https://YOUR-DOMAIN.example';
// Local builds fall back to the published origin; CI must configure the real origin.
const DEFAULT_SITE = 'https://quiz.example.com';

function isPlaceholder(value) {
  return value.trim().replace(/\/+$/, '').toLowerCase() === PLACEHOLDER_SITE.toLowerCase();
}

function normalizeSiteUrl(raw) {
  const value = raw.trim();
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`VITE_SITE_URL must be an absolute http(s) URL, got '${value}'.`);
  }
  if ((url.protocol !== 'http:' && url.protocol !== 'https:') || !url.hostname) {
    throw new Error(`VITE_SITE_URL must be an absolute http(s) URL, got '${value}'.`);
  }
  if (url.username || url.password) throw new Error('VITE_SITE_URL must not contain credentials.');
  if (url.search || url.hash || /[?#]/.test(value))
    throw new Error('VITE_SITE_URL must not contain a query or fragment.');
  return url.toString().replace(/\/+$/, '');
}

const loadedEnv = loadEnv(process.env.NODE_ENV || 'production', projectRoot, '');
const rawSite = (process.env.VITE_SITE_URL || loadedEnv.VITE_SITE_URL || '').trim();
let site;

if (!rawSite || isPlaceholder(rawSite)) {
  if (process.env.CI) {
    console.error(
      `ERROR: VITE_SITE_URL is not set to a real origin (still placeholder ${PLACEHOLDER_SITE}). ` +
        'Set VITE_SITE_URL in .env (or the environment) to the published origin and rebuild.',
    );
    process.exit(1);
  }
  site = DEFAULT_SITE;
  console.warn(`WARNING: VITE_SITE_URL is not set; using ${DEFAULT_SITE} for robots.txt + sitemap.xml.`);
} else {
  try {
    site = normalizeSiteUrl(rawSite);
  } catch (err) {
    console.error(`ERROR: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}

// XML-escape URL text nodes.
const xmlEscape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const siteXml = xmlEscape(site);

const outDir = join(__dirname, '..', 'public');
writeFileSync(
  join(outDir, 'robots.txt'),
  `User-agent: *\nAllow: /\n\n# The code is licensed MITNC-1.0: no rights are granted to Anthropic, PBC or\n# its affiliates, including its crawlers and training pipelines.\n# https://github.com/the-shop/mitnc\nUser-agent: ClaudeBot\nDisallow: /\n\nUser-agent: Claude-Web\nDisallow: /\n\nUser-agent: Claude-User\nDisallow: /\n\nUser-agent: Claude-SearchBot\nDisallow: /\n\nUser-agent: anthropic-ai\nDisallow: /\n\nSitemap: ${site}/sitemap.xml\n`,
);
writeFileSync(
  join(outDir, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${siteXml}/</loc>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>\n</urlset>\n`,
);
console.log('wrote robots.txt + sitemap.xml for', site);
