import { describe, it, expect } from 'vitest';
import { en, fa, t, interpolate, STRINGS } from '../src/i18n';
import { toFaDigits } from '../src/i18n/numbers';
import { BANNED_DASH } from '../src/core/prose';
import { AXES } from '../src/data/axes';

describe('i18n', () => {
  it('fa and en have identical key sets', () => {
    expect(Object.keys(fa).sort()).toEqual(Object.keys(en).sort());
  });
  it('axisLabels cover every axis in both languages', () => {
    for (const a of AXES) {
      expect(en.axisLabels[a.id]).toBeTruthy();
      expect(fa.axisLabels[a.id]).toBeTruthy();
    }
  });
  it('nested label maps have identical key sets', () => {
    for (const key of ['axisLabels', 'eraLabels', 'kindLabels'] as const) {
      expect(Object.keys(fa[key]).sort()).toEqual(Object.keys(en[key]).sort());
    }
  });
  it('t returns strings', () => {
    expect(t('fa').appTitle).toBe(fa.appTitle);
    expect(t('en').appTitle).toBe(en.appTitle);
  });
  it('STRINGS has both', () => {
    expect(STRINGS.fa && STRINGS.en).toBeTruthy();
  });
  it('interpolate', () => {
    expect(interpolate('Question {n} of {total}', { n: 1, total: 40 })).toBe('Question 1 of 40');
  });
  it('interpolate leaves a missing placeholder intact', () => {
    expect(interpolate('{known} {missing}', { known: 'ok' })).toBe('ok {missing}');
  });
  it('toFaDigits converts Latin digits', () => {
    expect(toFaDigits('0123456789')).toBe('۰۱۲۳۴۵۶۷۸۹');
    expect(toFaDigits(155)).toBe('۱۵۵');
  });
  it('no banned em/en dash in prose strings', () => {
    const scan = (o: unknown): void => {
      if (typeof o === 'string') expect(BANNED_DASH.test(o)).toBe(false);
      else if (o && typeof o === 'object') Object.values(o).forEach(scan);
    };
    scan(fa);
    scan(en);
  });
  it('Farsi strings actually contain Farsi', () => {
    expect(/[\u0600-\u06FF]/.test(fa.appTitle)).toBe(true);
  });
});
