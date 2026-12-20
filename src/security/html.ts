/**
 * HTML sink helpers.
 *
 * `html` is a tagged template: every interpolation is escaped, so only the
 * static template text (authored in this repo) can produce markup. When the
 * browser enforces Trusted Types, the result is minted through a policy that
 * is private to this module; nothing else can create raw HTML.
 */

interface TrustedHTMLLike {
  toString(): string;
}
interface TrustedTypePolicyLike {
  createHTML(input: string): TrustedHTMLLike;
}
interface TrustedTypePolicyFactoryLike {
  createPolicy(name: string, rules: { createHTML(input: string): string }): TrustedTypePolicyLike;
}

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value: unknown): string {
  return String(value).replace(/[&<>"']/g, (ch) => ESCAPES[ch]!);
}

const trustedTypes = (globalThis as { trustedTypes?: TrustedTypePolicyFactoryLike }).trustedTypes;
// The policy name 'arda-html' is reserved by this module (see docs/ARCHITECTURE.md).
const policy = trustedTypes?.createPolicy('arda-html', { createHTML: (input) => input });

export function html(strings: TemplateStringsArray, ...values: unknown[]): string {
  let out = strings[0] ?? '';
  for (let i = 0; i < values.length; i++) {
    out += escapeHtml(values[i]) + (strings[i + 1] ?? '');
  }
  return policy ? (policy.createHTML(out) as unknown as string) : out;
}
