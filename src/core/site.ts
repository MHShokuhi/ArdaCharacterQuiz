/** Site-origin helpers shared by the build config and the share UI. */

const PLACEHOLDER_SITE_URL = 'https://YOUR-DOMAIN.example';

/** True for the untouched `.env.example` value (case- and slash-insensitive). */
export function isPlaceholderSiteUrl(value: string): boolean {
  return value.trim().replace(/\/+$/, '').toLowerCase() === PLACEHOLDER_SITE_URL.toLowerCase();
}

/** True for hosts reserved for documentation/examples (RFC 2606). */
export function isPlaceholderHost(host: string): boolean {
  const h = host.toLowerCase();
  return h.endsWith('.example') || h === 'example.com' || h.endsWith('.example.com');
}
