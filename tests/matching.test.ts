import { describe, it, expect } from 'vitest';
import {
  clamp,
  cosine,
  euclidean,
  pearson,
  pearsonWeighted,
  centeredCosine,
  axisStats,
  buildUserVector,
  axisAlignment,
  similarity,
  rankCharacters,
  pickFamiliarMatch,
  FAMILIARITY_MATCH_MARGIN,
  match,
  findShadowTwin,
  findIconicCompanion,
  isNeutralProfile,
  topReasons,
  FULL_RANGE,
} from '../src/core/matching';
import { AXES, AXIS_IDS, AXIS_COUNT } from '../src/data/axes';
import { CHARACTERS, MATCHABLE_CHARACTERS } from '../src/data/characters';
import { QUESTIONS } from '../src/data/questions';
import type { Character, MatchResult, Question } from '../src/core/types';

const D = AXIS_COUNT;

function fakeChar(slug: string, vector: number[], extra: Partial<Character> = {}): Character {
  return {
    slug,
    name: { en: slug, fa: slug },
    title: { en: '', fa: '' },
    kind: 'mortal',
    houseColors: ['#000000', '#ffffff'],
    era: 'first-age',
    appearedInFirstAge: true,
    matchable: true,
    vector,
    ardaUrl: 'https://arda.ir/encyclopediaofarda/',
    ...extra,
  };
}

describe('numeric helpers', () => {
  it('clamp', () => {
    expect(clamp(5, -1, 1)).toBe(1);
    expect(clamp(-5, -1, 1)).toBe(-1);
    expect(clamp(NaN, -1, 1)).toBe(0);
  });
  it('cosine known values', () => {
    expect(cosine([1, 0], [1, 0])).toBeCloseTo(1, 9);
    expect(cosine([1, 0], [0, 1])).toBeCloseTo(0, 9);
    expect(cosine([1, 0], [-1, 0])).toBeCloseTo(-1, 9);
    expect(cosine([1, 1], [1, 1])).toBeCloseTo(1, 9);
    expect(cosine([0, 0], [1, 1])).toBe(0);
    expect(cosine([], [])).toBe(0);
  });
  it('cosine symmetry', () => {
    expect(cosine([1, 2, 3], [4, 5, 6])).toBeCloseTo(cosine([4, 5, 6], [1, 2, 3]), 9);
  });
  it('euclidean', () => {
    expect(euclidean([0, 0], [3, 4])).toBeCloseTo(5, 9);
    expect(euclidean([1], [1])).toBe(0);
  });
  it('pearson', () => {
    expect(pearson([1, 2, 3, 4], [1, 2, 3, 4])).toBeCloseTo(1, 9);
    expect(pearson([1, 2, 3, 4], [4, 3, 2, 1])).toBeCloseTo(-1, 9);
    expect(pearson([1, 1, 1], [1, 2, 3])).toBe(0); // zero variance
    expect(pearson([], [])).toBe(0);
  });
  it('centeredCosine removes constant offset', () => {
    const mean = [1, 1];
    const a = [1, 1];
    const b = [1, 1];
    expect(centeredCosine(a, b, mean)).toBe(0); // no variance -> 0
  });
  it('centeredCosine known value after centering', () => {
    // [2,0] and [0,2] centred on [1,1] become [1,-1] and [-1,1]: opposite.
    expect(centeredCosine([2, 0], [0, 2], [1, 1])).toBeCloseTo(-1, 9);
  });
});

describe('axisStats', () => {
  it('computes mean and std', () => {
    const stats = axisStats(
      [
        [2, 0],
        [0, 0],
        [1, 0],
        [-1, 0],
      ],
      2,
    );
    expect(stats.mean[0]).toBeCloseTo(0.5, 9);
    expect(stats.mean[1]).toBe(0);
    expect(stats.std[0]).toBeGreaterThan(0);
    expect(stats.std[1]).toBe(0); // axis 1 has no spread at all
  });
  it('handles empty', () => {
    const s = axisStats([], 3);
    expect(s.mean).toEqual([0, 0, 0]);
    expect(s.std).toEqual([0, 0, 0]);
  });
});

describe('buildUserVector', () => {
  const questions: Question[] = [
    { id: 'a', axis: 'x', direction: 1, text: { en: '', fa: '' } },
    { id: 'b', axis: 'x', direction: -1, text: { en: '', fa: '' } },
    { id: 'c', axis: 'y', direction: 1, text: { en: '', fa: '' } },
  ];
  it('averages per axis and applies direction', () => {
    const { vector, answeredAxes, answeredCount } = buildUserVector(
      [
        { questionId: 'a', value: 2 },
        { questionId: 'b', value: 2 },
        { questionId: 'c', value: -1 },
      ],
      questions,
      ['x', 'y', 'z'],
      0,
    );
    // x: (+2*1 + 2*-1)/2 = 0 ; y: -1 ; z unanswered fallback 0
    expect(vector).toEqual([0, -1, 0]);
    expect(answeredAxes).toEqual(['x', 'y']);
    expect(answeredCount).toBe(3);
  });
  it('applies weights', () => {
    const wq: Question[] = [
      { id: 'a', axis: 'x', direction: 1, weight: 3, text: { en: '', fa: '' } },
      { id: 'b', axis: 'x', direction: 1, weight: 1, text: { en: '', fa: '' } },
    ];
    const { vector } = buildUserVector(
      [
        { questionId: 'a', value: 2 },
        { questionId: 'b', value: -2 },
      ],
      wq,
      ['x'],
      0,
    );
    // (2*3 + -2*1)/(3+1) = 4/4 = 1
    expect(vector[0]).toBeCloseTo(1, 9);
  });
  it('dedupes duplicate question ids (last wins)', () => {
    const { vector, answeredCount } = buildUserVector(
      [
        { questionId: 'a', value: 2 },
        { questionId: 'a', value: -2 },
        { questionId: 'c', value: 1 },
      ],
      questions,
      ['x', 'y', 'z'],
      0,
    );
    // 'a' counts once, with the last value (-2) on axis x
    expect(vector).toEqual([-2, 1, 0]);
    expect(answeredCount).toBe(2);
  });
  it('ignores unknown questions', () => {
    const { vector, answeredCount } = buildUserVector([{ questionId: 'nope', value: 2 }], questions, ['x', 'y'], 0);
    expect(vector).toEqual([0, 0]);
    expect(answeredCount).toBe(0);
  });
  it('clamps to range', () => {
    const { vector } = buildUserVector([{ questionId: 'c', value: 99 as 2 }], questions, ['x', 'y'], 0);
    expect(vector[1]).toBe(2);
  });
  it('empty answers => neutral', () => {
    const { vector } = buildUserVector([], questions, ['x', 'y'], 0);
    expect(vector).toEqual([0, 0]);
  });
});

describe('pearsonWeighted', () => {
  it('is 1 for identical vectors', () => {
    expect(pearsonWeighted([1, 2, 3], [1, 2, 3], [1, 2, 3])).toBeCloseTo(1, 9);
  });
  it('is 0 when a zero weight removes the only varying axis', () => {
    // a and b vary only on axis 1; weighting that axis 0 leaves no variance
    expect(pearsonWeighted([0, 1, 0], [0, 2, 0], [1, 0, 1])).toBe(0);
  });
  it('hand-computed non-trivial case', () => {
    // totalW=4, means 3/4 and 1, covariance -1, variances 11/4 and 2
    expect(pearsonWeighted([1, 0, 2], [2, 1, 0], [1, 2, 1])).toBeCloseTo(-1 / Math.sqrt(5.5), 9);
  });
  it('is NOT plain pearson on sqrt-scaled vectors', () => {
    // The docstring warns about exactly this mistake: per-coordinate scaling
    // before plain pearson is not equivalent to weighted pearson.
    const a = [1, 2, 3];
    const b = [3, 2, 1];
    const w = [1, 4, 1];
    const scaled = (v: number[]) => v.map((x, i) => x * Math.sqrt(w[i] ?? 1));
    expect(pearsonWeighted(a, b, w)).toBeCloseTo(-1, 9);
    expect(pearson(scaled(a), scaled(b))).toBeCloseTo(1 / 7, 9);
    expect(pearsonWeighted(a, b, w)).not.toBeCloseTo(pearson(scaled(a), scaled(b)), 3);
  });
  it('all-ones weights equal plain pearson', () => {
    expect(pearsonWeighted([1, 2, 3, 4], [4, 3, 2, 1], [1, 1, 1, 1])).toBeCloseTo(
      pearson([1, 2, 3, 4], [4, 3, 2, 1]),
      9,
    );
  });
});

describe('axisAlignment', () => {
  it('1 when equal, 0 at extremes', () => {
    expect(axisAlignment(1, 1)).toBe(1);
    expect(axisAlignment(2, -2)).toBe(0);
    expect(axisAlignment(0, 1)).toBeCloseTo(0.75, 9);
  });
  it('clamps', () => {
    expect(axisAlignment(99, -99)).toBe(0);
  });
});

describe('similarity metrics', () => {
  const a = [2, 1, 0, -1, -2, 0, 1, 1, 0, 0];
  const b = [2, 1, 0, -1, -2, 0, 1, 1, 0, 0];
  const stats = axisStats([a, b], D);
  it('identical vector scores highest for all metrics', () => {
    for (const metric of ['cosine', 'euclidean', 'pearson', 'centered-cosine', 'hybrid'] as const) {
      const sSelf = similarity(a, b, { metric, stats });
      const sOther = similarity(
        a,
        a.map((x) => -x),
        { metric, stats },
      );
      expect(sSelf).toBeGreaterThanOrEqual(sOther - 1e-9);
    }
  });
  it('hybrid in [0,1]', () => {
    const s = similarity(
      a,
      a.map((x) => -x),
      { metric: 'hybrid', stats },
    );
    expect(s).toBeGreaterThanOrEqual(0);
    expect(s).toBeLessThanOrEqual(1);
  });
  it('hybrid extremity prior favours the more extreme archetype at equal shape', () => {
    // Zero user: Pearson term ties (0 variance), Euclidean favours the nearer
    // [1,0], but the norm prior favouring [2,0] outweighs it.
    const nearer = similarity([0, 0], [1, 0], { metric: 'hybrid' });
    const extreme = similarity([0, 0], [2, 0], { metric: 'hybrid' });
    expect(extreme).toBeGreaterThan(nearer);
    expect(extreme).toBeLessThanOrEqual(1);
  });
  it('euclidean max range', () => {
    expect(FULL_RANGE).toBe(4);
  });
  it('handles shorter vectors by padding', () => {
    expect(() => similarity([1, 0], [1], { metric: 'hybrid' })).not.toThrow();
  });
  it('defaults to hybrid when metric is omitted', () => {
    const a = [2, 1, 0, -1, -2, 0, 1, 1, 0, 0];
    const b = [1, 2, 0, 0, -1, 1, 0, 0, 1, -2];
    expect(similarity(a, b)).toBeCloseTo(similarity(a, b, { metric: 'hybrid' }), 9);
    expect(similarity(a, b)).not.toBeCloseTo(similarity(a, b, { metric: 'pearson' }), 3);
  });
  it('down-weights unanswered axes by 0.35', () => {
    // euclidean, so the value is hand-computable: user [2,0] vs char [0,0].
    // All axes answered: maxDist = sqrt(32), sim = 1 - 2/sqrt(32).
    // Only axis x answered: y weight 0.35, maxDist = sqrt(16 + 0.35*16).
    const all = similarity([2, 0], [0, 0], { metric: 'euclidean', axisIds: ['x', 'y'], answeredAxes: ['x', 'y'] });
    expect(all).toBeCloseTo(1 - 2 / Math.sqrt(32), 9);
    const partial = similarity([2, 0], [0, 0], { metric: 'euclidean', axisIds: ['x', 'y'], answeredAxes: ['x'] });
    expect(partial).toBeCloseTo(1 - 2 / Math.sqrt(21.6), 9);
    expect(partial).not.toBeCloseTo(all, 3);
  });
  it('throws on an unknown metric', () => {
    expect(() => similarity([1, 0], [1, 0], { metric: 'bogus' as never })).toThrow('unknown metric: bogus');
  });
  it('centered-cosine without stats throws', () => {
    expect(() => similarity([1, 0], [1, 0], { metric: 'centered-cosine' })).toThrow(
      'centered-cosine requires population stats',
    );
  });
});

describe('familiarity ranking', () => {
  it('keeps the relevance ranking independent of fame', () => {
    const user = [2, 1, 0, -1, -2, 0, 1, 1, 0, 0];
    const near = [...user];
    near[0] = 1;
    const ranked = rankCharacters({
      userVector: user,
      answeredAxes: AXIS_IDS,
      axisIds: AXIS_IDS,
      characters: [fakeChar('famous-near', near, { fame: 1 }), fakeChar('exact', user, { fame: 0.4 })],
    });
    expect(ranked.map((r) => r.character.slug)).toEqual(['exact', 'famous-near']);
  });
});

describe('rankCharacters', () => {
  const pool = [
    fakeChar('a', new Array(D).fill(2)),
    fakeChar('b', new Array(D).fill(-2)),
    fakeChar('c', new Array(D).fill(0)),
    fakeChar('d', new Array(D).fill(0), { matchable: false }),
  ];
  it('excludes non-matchable', () => {
    const ranked = rankCharacters({
      userVector: new Array(D).fill(2),
      answeredAxes: AXIS_IDS,
      axisIds: AXIS_IDS,
      characters: pool,
    });
    expect(ranked.map((r) => r.character.slug)).not.toContain('d');
  });
  it('deterministic tie-break by slug on equal scores', () => {
    const same = [
      fakeChar('zed', new Array(D).fill(0)),
      fakeChar('alpha', new Array(D).fill(0)),
      fakeChar('mid', new Array(D).fill(0)),
    ];
    const ranked = rankCharacters({
      userVector: new Array(D).fill(0),
      answeredAxes: AXIS_IDS,
      axisIds: AXIS_IDS,
      characters: same,
    });
    expect(ranked.map((r) => r.character.slug)).toEqual(['alpha', 'mid', 'zed']);
  });
  it('matches user vector to identical character first', () => {
    const target = fakeChar('target', [2, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const ranked = rankCharacters({
      userVector: [2, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      answeredAxes: AXIS_IDS,
      axisIds: AXIS_IDS,
      characters: [...pool, target],
    });
    expect(ranked[0]!.character.slug).toBe('target');
  });
  it('normalizes cosine, pearson and centered-cosine rankings to 0..1', () => {
    const mixedPool = [
      fakeChar('high', new Array(D).fill(2)),
      fakeChar('low', new Array(D).fill(-2)),
      fakeChar('flat', new Array(D).fill(0)),
    ];
    const userVector = new Array(D).fill(1);
    for (const metric of ['cosine', 'pearson', 'centered-cosine'] as const) {
      const ranked = rankCharacters({
        userVector,
        answeredAxes: AXIS_IDS,
        axisIds: AXIS_IDS,
        characters: mixedPool,
        metric,
      });
      expect(ranked).toHaveLength(mixedPool.length);
      for (const r of ranked) {
        expect(r.score).toBeGreaterThanOrEqual(0);
        expect(r.score).toBeLessThanOrEqual(1);
      }
    }
  });
});

describe('pickFamiliarMatch', () => {
  const result = (slug: string, score: number, fame: number, vector: number[]): MatchResult => ({
    character: fakeChar(slug, vector, { fame }),
    score,
    similarity: score,
    contributions: [],
    topReasons: [],
  });

  it('chooses the most familiar candidate only within the fixed relevance margin', () => {
    const ranked = [
      result('best-fit', 0.9, 0.4, new Array(D).fill(1)),
      result('familiar-near', 0.9 - FAMILIARITY_MATCH_MARGIN, 1, new Array(D).fill(-1)),
      result('familiar-far', 0.9 - FAMILIARITY_MATCH_MARGIN - 0.001, 1, new Array(D).fill(2)),
    ];
    expect(pickFamiliarMatch(ranked).character.slug).toBe('familiar-near');
  });

  it('returns the raw top match if no familiar candidate is close enough', () => {
    const ranked = [
      result('best-fit', 0.9, 0.4, new Array(D).fill(1)),
      result('famous', 0.9 - FAMILIARITY_MATCH_MARGIN - 0.001, 1, new Array(D).fill(-1)),
    ];
    expect(pickFamiliarMatch(ranked).character.slug).toBe('best-fit');
  });

  it('uses similarity then slug to break equal-fame ties deterministically', () => {
    const ranked = [
      result('z-near', 0.9, 1, new Array(D).fill(1)),
      result('b-tie', 0.89, 1, new Array(D).fill(-1)),
      result('a-tie', 0.89, 1, new Array(D).fill(2)),
    ];
    expect(pickFamiliarMatch(ranked).character.slug).toBe('z-near');
    expect(pickFamiliarMatch([ranked[2]!, ranked[1]!]).character.slug).toBe('a-tie');
  });

  it('throws when no matchable candidates exist', () => {
    expect(() => pickFamiliarMatch([])).toThrow('No matchable characters available.');
  });
});

describe('topReasons', () => {
  it('returns k sorted', () => {
    const contribs = AXES.map((a, i) => ({
      axisId: a.id,
      user: 1,
      character: 1,
      alignment: 1 - i * 0.05,
      contribution: i,
    }));
    expect(topReasons(contribs, 3)).toHaveLength(3);
  });
  it('orders by alignment-weighted score, not input order', () => {
    const mk = (axisId: string, alignment: number, character: number, contribution: number) => ({
      axisId,
      user: 1,
      character,
      alignment,
      contribution,
    });
    const contribs = [
      mk('a', 0.6, 2, 0), // score 0.6 * (0.5 + 2/4) = 0.6
      mk('b', 1.0, 2, 0), // score 1.0 * 1.0 = 1.0
      mk('c', 0.8, 2, 0), // score 0.8 * 1.0 = 0.8
    ];
    expect(topReasons(contribs, 3).map((r) => r.axisId)).toEqual(['b', 'c', 'a']);
  });
  it('breaks equal scores by |contribution|', () => {
    const mk = (axisId: string, contribution: number) => ({
      axisId,
      user: 1,
      character: 2,
      alignment: 1,
      contribution,
    });
    const contribs = [mk('a', 1), mk('b', 5)];
    expect(topReasons(contribs, 2).map((r) => r.axisId)).toEqual(['b', 'a']);
  });
});

describe('findShadowTwin', () => {
  const user = [2, 1, 0, -1, -2, 0, 1, 1, 0, 0];
  const resultFor = (c: Character): MatchResult => ({
    character: c,
    score: 1,
    similarity: 1,
    contributions: [],
    topReasons: [],
  });

  it('curated path returns the curated twin from the ranked pool', () => {
    const primary = fakeChar('hero', [...user], { shadowTwin: 'villain' });
    const twin = fakeChar(
      'villain',
      user.map((x) => -x),
    );
    const ranked = [resultFor(primary), resultFor(twin)];
    const out = findShadowTwin({
      primary: resultFor(primary),
      ranked,
      userVector: user,
      axisIds: AXIS_IDS,
      characters: [primary, twin],
    });
    expect(out?.character.slug).toBe('villain');
  });

  it('curated path constructs a shadow-combined result when the twin is not ranked', () => {
    const primary = fakeChar('hero', [...user], { shadowTwin: 'villain' });
    const twin = fakeChar(
      'villain',
      user.map((x) => -x),
      { fame: 1.0 },
    );
    const ranked = [resultFor(primary)]; // twin deliberately absent
    const out = findShadowTwin({
      primary: resultFor(primary),
      ranked,
      userVector: user,
      axisIds: AXIS_IDS,
      characters: [primary, twin],
      answeredAxes: AXIS_IDS,
    });
    expect(out?.character.slug).toBe('villain');
    const matchingOpts = { metric: 'hybrid' as const, axisIds: AXIS_IDS, answeredAxes: AXIS_IDS };
    const simUser = similarity(user, twin.vector, matchingOpts);
    const simPrimary = similarity(primary.vector, twin.vector, matchingOpts);
    let inverted = 0;
    for (let i = 0; i < user.length; i++) {
      const p = user[i] ?? 0;
      const c = twin.vector[i] ?? 0;
      if (Math.sign(p) !== Math.sign(c) && Math.abs(p) >= 1 && Math.abs(c) >= 1) inverted++;
    }
    const inversion = inverted / user.length;
    const flawedBonus = twin.flawedTwin ? 0.1 : 0;
    const expected =
      Math.round((0.45 * simUser + 0.35 * simPrimary + 0.2 * inversion + flawedBonus + Number.EPSILON) * 1e6) / 1e6;
    expect(out!.score).toBe(expected);
    expect(out!.similarity).toBeCloseTo(simUser, 6);
  });

  it('curated constructed result only cites answered axes', () => {
    const primary = fakeChar('hero', [...user], { shadowTwin: 'villain' });
    const twin = fakeChar(
      'villain',
      user.map((x) => -x),
    );
    const ranked = [resultFor(primary)];
    const answered = [AXIS_IDS[0]!];
    const out = findShadowTwin({
      primary: resultFor(primary),
      ranked,
      userVector: user,
      axisIds: AXIS_IDS,
      characters: [primary, twin],
      answeredAxes: answered,
    });
    expect(out).not.toBeNull();
    expect(out!.topReasons.length).toBeGreaterThan(0);
    for (const r of out!.topReasons) expect(answered).toContain(r.axisId);
  });

  it('algorithmic fallback picks an inverted candidate, never the primary', () => {
    const primary = fakeChar('hero', [...user]);
    // inverts one strong axis (sign flip + sharp difference) and is otherwise
    // identical to the user, so it is both similar and inverted
    const inverted = fakeChar('flipped', [-2, 1, 0, -1, -2, 0, 1, 1, 0, 0], { flawedTwin: true });
    // close to the user but with NO inverted axis at all (same signs, no sharp gap)
    const close = fakeChar('close', [1, 1, 0, -1, -2, 0, 1, 1, 0, 0]);
    const ranked = [resultFor(primary)];
    const out = findShadowTwin({
      primary: resultFor(primary),
      ranked,
      userVector: user,
      axisIds: AXIS_IDS,
      characters: [primary, inverted, close],
      answeredAxes: AXIS_IDS,
    });
    expect(out).not.toBeNull();
    expect(out!.character.slug).not.toBe('hero');
    // 'close' has inversion 0, so the inverted pool contains only 'flipped'
    expect(out!.character.slug).toBe('flipped');
  });

  it('prefers actual inversions over sharp same-direction differences', () => {
    const zeros = new Array(D).fill(0);
    const primaryVector = [...zeros];
    primaryVector[0] = 2;
    const sharpOnly = [...zeros]; // |2 - 0| >= 2, but no pole inversion.
    const inverted = [...zeros];
    inverted[0] = -1;
    const primary = fakeChar('hero', primaryVector);
    const sharpCandidate = fakeChar('sharp-only', sharpOnly);
    const invertedCandidate = fakeChar('inverted', inverted);
    const out = findShadowTwin({
      primary: resultFor(primary),
      ranked: [resultFor(primary)],
      userVector: primaryVector,
      axisIds: AXIS_IDS,
      characters: [primary, sharpCandidate, invertedCandidate],
      answeredAxes: AXIS_IDS,
    });
    expect(out?.character.slug).toBe('inverted');
  });

  it('algorithmic fallback returns null when only an identical-vector twin exists', () => {
    const primary = fakeChar('hero', [...user]);
    const twin = fakeChar('twin', [...user]);
    const out = findShadowTwin({
      primary: resultFor(primary),
      ranked: [resultFor(primary)],
      userVector: user,
      axisIds: AXIS_IDS,
      characters: [primary, twin],
      answeredAxes: AXIS_IDS,
    });
    expect(out).toBeNull();
  });
});

describe('isNeutralProfile', () => {
  it('true only for an all-zero vector', () => {
    expect(isNeutralProfile([0, 0, 0])).toBe(true);
    expect(isNeutralProfile([])).toBe(true);
    expect(isNeutralProfile([1, 1, 1])).toBe(false); // constant non-zero carries magnitude
    expect(isNeutralProfile([0, 1, 0])).toBe(false);
    expect(isNeutralProfile([2, -2])).toBe(false);
  });
});

describe('findIconicCompanion', () => {
  const result = (slug: string, score: number, fame: number): MatchResult => ({
    character: fakeChar(slug, new Array(D).fill(0), { fame }),
    score,
    similarity: score,
    contributions: [],
    topReasons: [],
  });

  it('picks the best-known character inside the top N', () => {
    const ranked = [result('a', 0.9, 0.4), result('b', 0.88, 1), result('c', 0.86, 0.7)];
    expect(findIconicCompanion(ranked)?.character.slug).toBe('b');
  });

  it('ignores characters outside the top N', () => {
    const top = Array.from({ length: 10 }, (_, i) => result(`x${i}`, 0.9 - i * 0.01, 0.4));
    expect(findIconicCompanion([...top, result('famous', 0.5, 1)])).toBeNull();
  });

  it('excludes the given slugs (primary, shadow)', () => {
    const ranked = [result('primary', 0.9, 1), result('known', 0.89, 0.95)];
    expect(findIconicCompanion(ranked, ['primary'])?.character.slug).toBe('known');
  });

  it('slices to the top N before excluding, so an 11th-by-score character is out of the pool', () => {
    const ranked = [
      result('primary', 0.9, 1),
      ...Array.from({ length: 9 }, (_, i) => result(`x${i}`, 0.89 - i * 0.01, 0.4)),
      result('eleventh', 0.8, 1),
    ];
    // 'eleventh' is 11th by score; the top-10 slice (primary included) excludes it,
    // even though removing the primary first would have pulled it into the pool.
    expect(findIconicCompanion(ranked, ['primary'])).toBeNull();
  });

  it('returns null when nothing in the top is well known', () => {
    expect(findIconicCompanion([result('a', 0.9, 0.55)])).toBeNull();
  });

  it('breaks equal fame by score, then slug', () => {
    const ranked = [result('low', 0.7, 1), result('same', 0.9, 1), result('high', 0.9, 1)];
    expect(findIconicCompanion(ranked)?.character.slug).toBe('high');
  });

  it('does not depend on the input order', () => {
    const ranked = [result('c', 0.86, 0.7), result('a', 0.9, 0.4), result('b', 0.88, 1)];
    const shuffled = [ranked[1]!, ranked[0]!, ranked[2]!];
    expect(findIconicCompanion(shuffled)?.character.slug).toBe('b');
  });
});

describe('match (end to end on real dataset)', () => {
  it('deterministic', () => {
    const answers = QUESTIONS.map((q) => ({ questionId: q.id, value: 1 as const }));
    const a = match({ answers, questions: QUESTIONS, axisIds: AXIS_IDS, characters: CHARACTERS });
    const b = match({ answers, questions: QUESTIONS, axisIds: AXIS_IDS, characters: CHARACTERS });
    expect(a.primary.character.slug).toBe(b.primary.character.slug);
    expect(a.userVector).toEqual(b.userVector);
  });
  it('empty answers still returns a match', () => {
    const out = match({ answers: [], questions: QUESTIONS, axisIds: AXIS_IDS, characters: CHARACTERS });
    expect(out.primary).toBeTruthy();
    expect(out.ranked.length).toBe(MATCHABLE_CHARACTERS.length);
  });
  it('userVector length equals axis count', () => {
    const out = match({ answers: [], questions: QUESTIONS, axisIds: AXIS_IDS, characters: CHARACTERS });
    expect(out.userVector).toHaveLength(AXIS_COUNT);
  });
  it('dedupes duplicate question ids (last wins)', () => {
    const base = QUESTIONS.map((q) => ({ questionId: q.id, value: 1 as const }));
    const dup = match({
      answers: [...base, { questionId: QUESTIONS[0]!.id, value: -2 as const }],
      questions: QUESTIONS,
      axisIds: AXIS_IDS,
      characters: CHARACTERS,
    });
    const once = match({ answers: base, questions: QUESTIONS, axisIds: AXIS_IDS, characters: CHARACTERS });
    // the duplicate must not inflate the answered count
    expect(dup.answeredCount).toBe(once.answeredCount);
    expect(dup.answeredCount).toBe(QUESTIONS.length);
    // and the last value wins for that question's axis
    expect(dup.userVector).not.toEqual(once.userVector);
  });
  it('constant NON-zero vector does NOT trigger the neutral pool', () => {
    // Answering value = direction on every question gives +1 on every axis:
    // a constant vector, but with real magnitude, so it is not "neutral".
    const answers = QUESTIONS.map((q) => ({ questionId: q.id, value: q.direction as 1 | -1 }));
    const out = match({ answers, questions: QUESTIONS, axisIds: AXIS_IDS, characters: CHARACTERS });
    expect(out.userVector).toEqual(new Array(AXIS_COUNT).fill(1));
    // With a tiny pool the distinction is sharp: if the neutral pool fired,
    // the primary would have to be Frodo (the only neutral-pool member);
    // the correct primary is the character whose vector IS all 1s.
    const pool = [fakeChar('frodo', new Array(D).fill(0)), fakeChar('zzz', new Array(D).fill(1))];
    const small = match({
      answers,
      questions: QUESTIONS,
      axisIds: AXIS_IDS,
      characters: pool,
    });
    expect(small.primary.character.slug).toBe('zzz');
  });
});

describe('First Age characters can be the primary match', () => {
  // Answer exactly like a character: for each question, value = vector[axis] * direction.
  const answersLike = (slug: string) => {
    const c = CHARACTERS.find((x) => x.slug === slug)!;
    return QUESTIONS.map((q) => ({
      questionId: q.id,
      value: (c.vector[AXIS_IDS.indexOf(q.axis)]! * q.direction) as -2 | -1 | 0 | 1 | 2,
    }));
  };

  it('Fëanor wins outright when the user answers exactly like Fëanor', () => {
    const out = match({
      answers: answersLike('feanor'),
      questions: QUESTIONS,
      axisIds: AXIS_IDS,
      characters: CHARACTERS,
    });
    expect(out.userVector).toEqual(CHARACTERS.find((c) => c.slug === 'feanor')!.vector);
    expect(out.primary.character.slug).toBe('feanor');
    expect(out.primary.character.appearedInFirstAge).toBe(true);
  });

  it('Elwë (Thingol) wins outright when the user answers exactly like him', () => {
    const out = match({
      answers: answersLike('elwe-thingol'),
      questions: QUESTIONS,
      axisIds: AXIS_IDS,
      characters: CHARACTERS,
    });
    expect(out.primary.character.slug).toBe('elwe-thingol');
    expect(out.primary.character.appearedInFirstAge).toBe(true);
  });

  it('exact Gandalf / Fëanor answers return them as primary', () => {
    for (const slug of ['gandalf', 'feanor']) {
      const out = match({
        answers: answersLike(slug),
        questions: QUESTIONS,
        axisIds: AXIS_IDS,
        characters: CHARACTERS,
      });
      expect(out.primary.character.slug).toBe(slug);
    }
  });

  it('Fëanor remains the raw top match, with primary score loss strictly bounded', () => {
    const out = match({
      answers: answersLike('feanor'),
      questions: QUESTIONS,
      axisIds: AXIS_IDS,
      characters: CHARACTERS,
    });
    const best = Math.max(...out.ranked.map((r) => r.score));
    const feanor = out.ranked.find((r) => r.character.slug === 'feanor')!;
    expect(feanor.score).toBeCloseTo(best, 5);
    expect(out.primary.score).toBeGreaterThanOrEqual(best - FAMILIARITY_MATCH_MARGIN);
    const byScore = [...out.ranked].sort((a, b) => b.score - a.score);
    expect(byScore[0]!.character.slug).toBe('feanor');
    expect(byScore.slice(0, 10).some((r) => r.character.appearedInFirstAge)).toBe(true);
  });
});
