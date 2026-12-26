import { describe, it, expect } from 'vitest';
import { AXES, AXIS_COUNT } from '../src/data/axes';
import { CHARACTERS, MATCHABLE_CHARACTERS } from '../src/data/characters';
import { QUESTIONS, LIKERT } from '../src/data/questions';
import { MAX_SCORE } from '../src/core/types';
import { NEUTRAL_SLUGS } from '../src/core/matching';
import { BANNED_DASH } from '../src/core/prose';
import { en, fa } from '../src/i18n';

const slugs = new Set(CHARACTERS.map((c) => c.slug));

describe('axes', () => {
  it('8-12 axes', () => {
    expect(AXIS_COUNT).toBeGreaterThanOrEqual(8);
    expect(AXIS_COUNT).toBeLessThanOrEqual(12);
  });
  it('unique ids, bilingual', () => {
    expect(new Set(AXES.map((a) => a.id)).size).toBe(AXES.length);
    for (const a of AXES) {
      expect(a.nameEn && a.nameFa && a.positiveEn && a.positiveFa && a.negativeEn && a.negativeFa).toBeTruthy();
    }
  });
});

describe('questions', () => {
  it('every axis has 4 questions, balanced 2 positive / 2 negative', () => {
    for (const a of AXES) {
      const axisQuestions = QUESTIONS.filter((q) => q.axis === a.id);
      expect(axisQuestions).toHaveLength(4);
      expect(axisQuestions.filter((q) => q.direction === 1)).toHaveLength(2);
      expect(axisQuestions.filter((q) => q.direction === -1)).toHaveLength(2);
    }
  });
  it('unique ids, valid axis, direction, bilingual', () => {
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
    for (const q of QUESTIONS) {
      expect(AXES.some((a) => a.id === q.axis)).toBe(true);
      expect(q.direction === 1 || q.direction === -1).toBe(true);
      expect(q.text.en && q.text.fa).toBeTruthy();
    }
  });
  it('likert has 5 symmetric options', () => {
    expect(LIKERT.map((l) => l.value)).toEqual([-2, -1, 0, 1, 2]);
  });
});

describe('characters', () => {
  it('80-160 matchable', () => {
    expect(MATCHABLE_CHARACTERS.length).toBeGreaterThanOrEqual(80);
    expect(MATCHABLE_CHARACTERS.length).toBeLessThanOrEqual(160);
  });
  it('unique slugs', () => expect(slugs.size).toBe(CHARACTERS.length));
  it('no two matchable characters share an identical vector', () => {
    const keys = MATCHABLE_CHARACTERS.map((c) => c.vector.join(','));
    expect(new Set(keys).size).toBe(keys.length);
  });
  it('vector length + integer range', () => {
    for (const c of CHARACTERS) {
      expect(c.vector).toHaveLength(AXIS_COUNT);
      for (const v of c.vector) {
        expect(Number.isInteger(v)).toBe(true);
        expect(v).toBeGreaterThanOrEqual(-MAX_SCORE);
        expect(v).toBeLessThanOrEqual(MAX_SCORE);
      }
    }
  });
  it('required bilingual fields + heraldic colors', () => {
    for (const c of CHARACTERS) {
      expect(c.name.en && c.name.fa).toBeTruthy();
      // title may be empty (no Tolkien Gateway Titles value); must be a string
      expect(typeof c.title.en).toBe('string');
      expect(typeof c.title.fa).toBe('string');
      expect(c.houseColors).toHaveLength(2);
      expect(c.houseColors[0]).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(c.houseColors[1]).toMatch(/^#[0-9a-fA-F]{6}$/);
    }
  });
  it('fame is a finite number in [0,1] when present', () => {
    for (const c of CHARACTERS) {
      if (c.fame === undefined) continue;
      expect(Number.isFinite(c.fame)).toBe(true);
      expect(c.fame).toBeGreaterThanOrEqual(0);
      expect(c.fame).toBeLessThanOrEqual(1);
    }
  });
  it('every era and kind has a label in both languages', () => {
    for (const c of CHARACTERS) {
      expect(en.eraLabels[c.era]).toBeTruthy();
      expect(fa.eraLabels[c.era]).toBeTruthy();
      expect(en.kindLabels[c.kind]).toBeTruthy();
      expect(fa.kindLabels[c.kind]).toBeTruthy();
    }
  });
  it('shadowTwin targets exist + matchable + not self', () => {
    for (const c of CHARACTERS) {
      if (!c.shadowTwin) continue;
      expect(slugs.has(c.shadowTwin)).toBe(true);
      expect(c.shadowTwin).not.toBe(c.slug);
      expect(CHARACTERS.find((x) => x.slug === c.shadowTwin)!.matchable).toBe(true);
    }
  });
  it('everyman pool slugs exist and are matchable', () => {
    for (const slug of NEUTRAL_SLUGS) {
      const c = CHARACTERS.find((x) => x.slug === slug);
      expect(c).toBeDefined();
      expect(c?.matchable).toBe(true);
    }
  });
  it('enough First Age matchable', () =>
    expect(MATCHABLE_CHARACTERS.filter((c) => c.appearedInFirstAge).length).toBeGreaterThanOrEqual(5));
  it('no banned dash in our English prose', () => {
    for (const c of CHARACTERS) {
      expect(BANNED_DASH.test(c.name.en)).toBe(false);
      expect(BANNED_DASH.test(c.title.en)).toBe(false);
    }
  });
  it('key requirement characters present across named works', () => {
    for (const slug of [
      'feanor',
      'finrod-felagund',
      'beleg-strongbow',
      'turin-turambar',
      'nienor',
      'glaurung',
      'mim',
      'turgon',
      'idril',
      'tuor',
      'earendil',
      'beren',
      'luthien',
      'dior',
      'hurin-thalion',
      'frodo',
      'samwise-gamgee',
      'aragorn',
      'gandalf',
      'sauron',
      'gollum',
      'bilbo-baggins',
      'galadriel',
      'elrond',
      'saruman',
      'boromir',
      'faramir',
      'morgoth',
    ]) {
      expect(slugs.has(slug)).toBe(true);
    }
  });
});
