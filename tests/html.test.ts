import { describe, expect, it } from 'vitest';
import { escapeHtml, html } from '../src/security/html';

describe('html tagged template', () => {
  it('escapes interpolated values', () => {
    expect(html`<b>${'<img src=x onerror="alert(1)">'}</b>`).toBe(
      '<b>&lt;img src=x onerror=&quot;alert(1)&quot;&gt;</b>',
    );
  });

  it('keeps static markup and escapes ampersands', () => {
    expect(html`<span class="x">${'a & b'}</span>`).toBe('<span class="x">a &amp; b</span>');
  });

  it('escapes every dangerous character', () => {
    expect(escapeHtml(`"'&<>`)).toBe('&quot;&#39;&amp;&lt;&gt;');
  });
});
