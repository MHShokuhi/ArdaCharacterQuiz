/** Shareable result links. Answers are encoded in the URL hash. */
import type { Answer } from './types';

function b64urlEncode(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecode(s: string): string {
  const pad = s.length % 4 === 0 ? '' : '='.repeat(4 - (s.length % 4));
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

/** Compact `id:value,id:value` form, then base64url. */
export function encodeAnswers(answers: Answer[]): string {
  const compact = answers.map((a) => `${a.questionId}:${a.value}`).join(',');
  return b64urlEncode(compact);
}

const VALID_ANSWER_VALUES = new Set(['-2', '-1', '0', '1', '2']);

export function decodeAnswers(encoded: string): Answer[] {
  try {
    const compact = b64urlDecode(encoded);
    if (!compact) return [];
    const occurrences = compact
      .split(',')
      .map((pair) => pair.split(':'))
      .filter((p): p is [string, string] => p.length === 2 && !!p[0]);
    // Choose the last raw occurrence first; invalid values do not fall back to an earlier value.
    const lastOccurrences = [...new Map(occurrences).entries()];
    const decoded = lastOccurrences
      .filter(([, v]) => VALID_ANSWER_VALUES.has(v))
      .map(([questionId, v]) => ({ questionId, value: Number(v) as Answer['value'] }));
    return decoded;
  } catch {
    return [];
  }
}

/** Build shareable URL for current page + answers. */
export function buildShareUrl(baseHref: string, answers: Answer[]): string {
  let url: URL;
  try {
    url = new URL(baseHref);
  } catch {
    // Relative href: resolve against the current page when available, else a
    // dummy origin (Node/test context). Never throw on a relative input.
    const base = typeof location !== 'undefined' ? location.href : 'https://example.com/';
    url = new URL(baseHref, base);
  }
  // Only set/replace the `a` hash param; any other hash params (e.g. #lang=)
  // are preserved instead of overwriting the whole fragment.
  const params = new URLSearchParams(url.hash.startsWith('#') ? url.hash.slice(1) : url.hash);
  params.set('a', encodeAnswers(answers));
  url.hash = params.toString();
  return url.toString();
}

export function readAnswersFromHash(hash: string): Answer[] {
  const m = /(?:^|[#&])a=([^&]+)/.exec(hash);
  return m && m[1] ? decodeAnswers(m[1]) : [];
}
