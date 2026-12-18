import { describe, it, expect } from 'vitest';
import { FAMILIARITY_MATCH_MARGIN, NEUTRAL_SLUGS, match } from '../src/core/matching';
import { AXIS_IDS } from '../src/data/axes';
import { MATCHABLE_CHARACTERS } from '../src/data/characters';
import { QUESTIONS } from '../src/data/questions';
import type { Answer, AnswerValue } from '../src/core/types';
import { mulberry32 } from '../scripts/mulberry32';

const RUNS = 20_000;

describe('synthetic distribution stress test', () => {
  it('keeps synthetic result shares spread while respecting the match-loss cap', () => {
    const rand = mulberry32(0x5eed1234);
    const counts = new Map<string, number>();

    for (let i = 0; i < RUNS; i++) {
      const answers: Answer[] = QUESTIONS.map((q) => ({
        questionId: q.id,
        value: (Math.floor(rand() * 5) - 2) as AnswerValue,
      }));
      const out = match({
        answers,
        questions: QUESTIONS,
        axisIds: AXIS_IDS,
        characters: MATCHABLE_CHARACTERS,
        skipExtras: true,
      });
      const bestSimilarity = Math.max(...out.ranked.map((r) => r.similarity));
      expect(out.primary.similarity).toBeGreaterThanOrEqual(bestSimilarity - FAMILIARITY_MATCH_MARGIN);
      const slug = out.primary.character.slug;
      counts.set(slug, (counts.get(slug) ?? 0) + 1);
    }

    const shares = MATCHABLE_CHARACTERS.map((c) => ({
      slug: c.slug,
      share: (counts.get(c.slug) ?? 0) / RUNS,
    })).sort((a, b) => b.share - a.share);

    const max = shares[0]?.share ?? 0;
    const top20 = shares.slice(0, 20).reduce((s, x) => s + x.share, 0);
    const entropy = -shares.reduce((s, x) => s + (x.share > 0 ? x.share * Math.log2(x.share) : 0), 0);

    // Uniform random answers are a stress test, not a model of real users.
    expect(max).toBeLessThan(0.04);
    expect(top20).toBeLessThan(0.4);
    expect(entropy).toBeGreaterThan(6.5);
  }, 120_000);

  it('returns a curated everyman for an all-neutral vector', () => {
    const answers = QUESTIONS.map((q) => ({ questionId: q.id, value: 0 as const }));
    const out = match({ answers, questions: QUESTIONS, axisIds: AXIS_IDS, characters: MATCHABLE_CHARACTERS });
    expect(NEUTRAL_SLUGS).toContain(out.primary.character.slug);
  }, 10_000);

  it('reproduces the same primary for the same answers', () => {
    const answers = QUESTIONS.map((q, i) => ({
      questionId: q.id,
      value: ((i % 5) - 2) as AnswerValue,
    }));
    const a = match({ answers, questions: QUESTIONS, axisIds: AXIS_IDS, characters: MATCHABLE_CHARACTERS });
    const b = match({ answers, questions: QUESTIONS, axisIds: AXIS_IDS, characters: MATCHABLE_CHARACTERS });
    expect(a.primary.character.slug).toBe(b.primary.character.slug);
  }, 10_000);

  it('returns their own character for more than 90% of exact-profile answers', () => {
    let hits = 0;
    for (const c of MATCHABLE_CHARACTERS) {
      const answers: Answer[] = QUESTIONS.map((q) => {
        const i = AXIS_IDS.indexOf(q.axis);
        return { questionId: q.id, value: ((c.vector[i] ?? 0) * q.direction) as AnswerValue };
      });
      const out = match({
        answers,
        questions: QUESTIONS,
        axisIds: AXIS_IDS,
        characters: MATCHABLE_CHARACTERS,
        skipExtras: true,
      });
      if (out.primary.character.slug === c.slug) hits++;
    }
    expect(hits / MATCHABLE_CHARACTERS.length).toBeGreaterThan(0.9);
  }, 20_000);
});
