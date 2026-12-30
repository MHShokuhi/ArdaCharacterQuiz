/**
 * Pure, deterministic multi-axis personality matching.
 *
 * Builds a user vector in [-2, 2]^n, ranks matchable characters, and selects
 * the primary by familiarity among close matches.
 * Default `hybrid` score: 0.8 * Pearson correlation (normalised to 0..1)
 * + 0.2 * Euclidean similarity against a 1.5x de-attenuated user vector
 * (Likert averaging shrinks user vectors toward 0; character archetypes are
 * scored at full +-2 scale) + 0.25 * extremity prior (character norm over
 * sqrt(dims) * FULL_RANGE, i.e. at most 0.5), divided by the weight sum (1.25)
 * so the score stays in [0, 1] without saturating ties at 1. The prior offsets the
 * systematic penalty the magnitude terms place on extreme archetypes
 * (heroes and villains scored with many +-2 traits), whose basins would
 * otherwise be nearly unreachable. `rankCharacters()` returns deterministic
 * best-first order; `match()` moves the selected primary to the front.
 */
import { MAX_SCORE } from './types';
import type { Answer, AxisContribution, Character, MatchOutput, MatchResult, Metric, Question } from './types';

export const FULL_RANGE = MAX_SCORE * 2; // width of [-2, 2]
/** Hybrid metric: Pearson weight (Euclidean takes the remainder). */
export const HYBRID_PEARSON_WEIGHT = 0.8;
/** Hybrid metric: user-vector de-attenuation factor for the Euclidean term. */
export const HYBRID_USER_STRETCH = 1.5;
/** Hybrid metric: weight of the norm-proportional extremity prior. */
export const HYBRID_EXTREMITY_WEIGHT = 0.25;
/** Familiarity can only break matches within this similarity margin of the pool's top. */
export const FAMILIARITY_MATCH_MARGIN = 0.02;
/** Down-weight applied to axes the user left unanswered (fallback vector value). */
export const UNANSWERED_AXIS_WEIGHT = 0.35;

/** How many of the closest matches the iconic companion is chosen from. */
export const ICONIC_TOP_N = 10;
/** Minimum fame for a character to be presented as the iconic companion. */
export const ICONIC_MIN_FAME = 0.8;

/** Curated everyman pool for an all-zero (fully neutral) answer vector. */
export const NEUTRAL_SLUGS = ['bilbo-baggins', 'samwise-gamgee', 'frodo', 'merry-brandybuck', 'pippin-took'];

// ---------------------------------------------------------------------------
// small numeric helpers
// ---------------------------------------------------------------------------

/** True for an all-zero (zero mean, zero variance) user vector; a constant non-zero vector is not neutral. */
export function isNeutralProfile(vector: readonly number[]): boolean {
  const dims = Math.max(1, vector.length);
  const mean = vector.reduce((s, x) => s + x, 0) / dims;
  const variance = vector.reduce((s, x) => s + (x - mean) ** 2, 0) / dims;
  return variance < 1e-12 && Math.abs(mean) < 1e-12;
}

export function clamp(x: number, lo: number, hi: number): number {
  if (typeof x !== 'number' || Number.isNaN(x)) return 0;
  return x < lo ? lo : x > hi ? hi : x;
}

export function round(x: number, digits = 6): number {
  const p = 10 ** digits;
  return Math.round((x + Number.EPSILON) * p) / p;
}

export function dot(a: number[], b: number[]): number {
  // Missing coordinates are treated as 0: vectors are padded to the longer
  // length, the same convention euclidean/pearson use below.
  let s = 0;
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) s += (a[i] ?? 0) * (b[i] ?? 0);
  return s;
}

export function norm(a: number[]): number {
  return Math.sqrt(dot(a, a));
}

export function euclidean(a: number[], b: number[]): number {
  // Missing coordinates are treated as 0: vectors are padded to the longer
  // length, the same convention dot/pearson use.
  let s = 0;
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) {
    const d = (a[i] ?? 0) - (b[i] ?? 0);
    s += d * d;
  }
  return Math.sqrt(s);
}

/** Cosine similarity in [-1, 1]. Returns 0 when either vector has zero norm. */
export function cosine(a: number[], b: number[]): number {
  const na = norm(a);
  const nb = norm(b);
  if (na === 0 || nb === 0) return 0;
  return dot(a, b) / (na * nb);
}

/** Pearson correlation in [-1, 1]. Returns 0 when variance is zero. */
export function pearson(a: number[], b: number[]): number {
  const n = Math.max(a.length, b.length);
  if (n === 0) return 0;
  let sa = 0;
  let sb = 0;
  for (let i = 0; i < n; i++) {
    sa += a[i] ?? 0;
    sb += b[i] ?? 0;
  }
  const ma = sa / n;
  const mb = sb / n;
  let num = 0;
  let da = 0;
  let db = 0;
  for (let i = 0; i < n; i++) {
    const x = (a[i] ?? 0) - ma;
    const y = (b[i] ?? 0) - mb;
    num += x * y;
    da += x * x;
    db += y * y;
  }
  if (da === 0 || db === 0) return 0;
  return num / Math.sqrt(da * db);
}

/**
 * Per-coordinate weighted Pearson correlation in [-1, 1].
 * Weights `w[i]` scale each coordinate's contribution to the mean, variance and
 * covariance. Returns 0 when total weight is 0 or either side has no variance.
 * Per-coordinate scaling before plain `pearson` is NOT equivalent to this.
 */
export function pearsonWeighted(a: number[], b: number[], w: number[]): number {
  const n = Math.max(a.length, b.length, w.length);
  if (n === 0) return 0;
  let totalW = 0;
  let sa = 0;
  let sb = 0;
  for (let i = 0; i < n; i++) {
    const wi = w[i] ?? 1;
    totalW += wi;
    sa += wi * (a[i] ?? 0);
    sb += wi * (b[i] ?? 0);
  }
  if (totalW === 0) return 0;
  const ma = sa / totalW;
  const mb = sb / totalW;
  let num = 0;
  let da = 0;
  let db = 0;
  for (let i = 0; i < n; i++) {
    const wi = w[i] ?? 1;
    const x = (a[i] ?? 0) - ma;
    const y = (b[i] ?? 0) - mb;
    num += wi * x * y;
    da += wi * x * x;
    db += wi * y * y;
  }
  if (da === 0 || db === 0) return 0;
  return num / Math.sqrt(da * db);
}

export function centeredCosine(a: number[], b: number[], mean: number[]): number {
  const n = Math.max(a.length, b.length, mean.length);
  const ca = new Array<number>(n);
  const cb = new Array<number>(n);
  for (let i = 0; i < n; i++) {
    ca[i] = (a[i] ?? 0) - (mean[i] ?? 0);
    cb[i] = (b[i] ?? 0) - (mean[i] ?? 0);
  }
  return cosine(ca, cb);
}

// ---------------------------------------------------------------------------
// per-axis population statistics
// ---------------------------------------------------------------------------

export interface AxisStats {
  /** Per-axis mean across matchable characters. */
  mean: number[];
  /** Per-axis population standard deviation. */
  std: number[];
}

export function axisStats(vectors: number[][], dims: number): AxisStats {
  const mean = new Array<number>(dims).fill(0);
  const std = new Array<number>(dims).fill(0);
  const count = vectors.length;
  if (count === 0) return { mean, std };
  for (const v of vectors) for (let i = 0; i < dims; i++) mean[i] = (mean[i] ?? 0) + (v[i] ?? 0);
  for (let i = 0; i < dims; i++) mean[i] = (mean[i] ?? 0) / count;
  for (const v of vectors) {
    for (let i = 0; i < dims; i++) {
      const d = (v[i] ?? 0) - (mean[i] ?? 0);
      std[i] = (std[i] ?? 0) + d * d;
    }
  }
  for (let i = 0; i < dims; i++) {
    std[i] = Math.sqrt((std[i] ?? 0) / count);
  }
  return { mean, std };
}

// ---------------------------------------------------------------------------
// building the user vector
// ---------------------------------------------------------------------------

export interface BuiltUserVector {
  vector: number[];
  answeredAxes: string[];
  answeredCount: number;
}

/**
 * Accumulate answers into a per-axis user vector in [-MAX_SCORE, MAX_SCORE].
 * Unanswered axes fall back to `fallback` (default 0 = neutral) and are flagged
 * in `answeredAxes`. Each axis is averaged over its contributing questions.
 */
export function buildUserVector(
  answers: Answer[],
  questions: Question[],
  axisIds: string[],
  fallback = 0,
): BuiltUserVector {
  const dims = axisIds.length;
  const sums = new Array<number>(dims).fill(0);
  const weightSums = new Array<number>(dims).fill(0);
  const byId = new Map(questions.map((q) => [q.id, q]));
  const axisIndex = new Map(axisIds.map((a, i) => [a, i]));

  let answeredCount = 0;
  // one answer per question; last wins. Prevents duplicate ids inflating the
  // weighted average / answered counts (e.g. hand-crafted share links).
  for (const a of new Map(answers.map((a) => [a.questionId, a])).values()) {
    const q = byId.get(a.questionId);
    if (!q) continue; // ignore unknown questions
    const idx = axisIndex.get(q.axis);
    if (idx === undefined) continue;
    if (typeof a.value !== 'number' || Number.isNaN(a.value)) continue; // ignore malformed answers
    const value = clamp(a.value, -MAX_SCORE, MAX_SCORE);
    const weight = q.weight ?? 1;
    sums[idx] = sums[idx]! + value * q.direction * weight;
    weightSums[idx] = weightSums[idx]! + weight;
    if (weight !== 0) answeredCount++;
  }

  const vector = new Array<number>(dims);
  const answeredAxes: string[] = [];
  for (let i = 0; i < dims; i++) {
    const w = weightSums[i]!;
    if (w > 0) {
      // weighted average per axis, clamped back into range
      vector[i] = clamp(sums[i]! / w, -MAX_SCORE, MAX_SCORE);
      answeredAxes.push(axisIds[i] ?? '');
    } else {
      vector[i] = fallback;
    }
  }
  return { vector, answeredAxes, answeredCount };
}

// ---------------------------------------------------------------------------
// scoring
// ---------------------------------------------------------------------------

/** Per-axis alignment 0..1 (1 = identical, 0 = opposite extremes). */
export function axisAlignment(userVal: number, charVal: number): number {
  const d = Math.abs(clamp(userVal, -MAX_SCORE, MAX_SCORE) - clamp(charVal, -MAX_SCORE, MAX_SCORE));
  return clamp(1 - d / FULL_RANGE, 0, 1);
}

export interface ScoreOptions {
  metric?: Metric;
  /** Per-axis population stats for centering. Required for centered-cosine only. */
  stats?: AxisStats;
  /** Optional per-axis weights. */
  weights?: number[];
  /**
   * Axes the user actually answered. Unanswered (fallback) axes are down-weighted
   * so a partial quiz doesn't penalize characters on unknown axes.
   */
  answeredAxes?: string[];
  /** Axis ids, parallel to vector indices. */
  axisIds?: string[];
}

interface PreparedPair {
  u: number[];
  c: number[];
  w: number[];
  maxDist: number;
}

function preparePair(user: number[], character: number[], opts: ScoreOptions): PreparedPair {
  const dims = Math.max(user.length, character.length);
  const u = user.slice();
  const c = character.slice();
  while (u.length < dims) u.push(0);
  while (c.length < dims) c.push(0);
  const w = buildWeights(dims, opts);
  let maxSq = 0;
  for (let i = 0; i < dims; i++) maxSq += (w[i] ?? 1) * FULL_RANGE * FULL_RANGE;
  return { u, c, w, maxDist: Math.sqrt(maxSq) || 1 };
}

function cosineMetric(p: PreparedPair): number {
  return cosine(applyWeights(p.u, p.w), applyWeights(p.c, p.w));
}

function euclideanMetric(p: PreparedPair): number {
  return 1 - euclidean(applyWeights(p.u, p.w), applyWeights(p.c, p.w)) / p.maxDist;
}

function pearsonMetric(p: PreparedPair): number {
  return pearsonWeighted(p.u, p.c, p.w);
}

function centeredCosineMetric(p: PreparedPair, opts: ScoreOptions): number {
  if (!opts.stats) throw new Error('centered-cosine requires population stats (opts.stats)');
  return centeredCosine(applyWeights(p.u, p.w), applyWeights(p.c, p.w), applyWeights(opts.stats.mean, p.w));
}

function hybridMetric(p: PreparedPair): number {
  const { u, c, w } = p;
  const cw = applyWeights(c, w);
  // 0.8 shape (Pearson, normalised to 0..1) + 0.2 magnitude (Euclidean
  // against the de-attenuated user vector) + extremity prior.
  // Do NOT use centered-cosine here: population centering made distinctive
  // characters unreachable (Aragorn 0.000%, Gandalf 0.005% in simulation).
  const pe = clamp((pearsonWeighted(u, c, w) + 1) / 2, 0, 1); // 0..1
  const stretched = u.map((x) => clamp(x * HYBRID_USER_STRETCH, -MAX_SCORE, MAX_SCORE));
  const eu = clamp(1 - euclidean(applyWeights(stretched, w), cw) / p.maxDist, 0, 1); // 0..1
  const extremity = norm(c) / (Math.sqrt(u.length) * FULL_RANGE);
  const weightSum = HYBRID_PEARSON_WEIGHT + (1 - HYBRID_PEARSON_WEIGHT) + HYBRID_EXTREMITY_WEIGHT;
  return clamp(
    (HYBRID_PEARSON_WEIGHT * pe + (1 - HYBRID_PEARSON_WEIGHT) * eu + HYBRID_EXTREMITY_WEIGHT * extremity) / weightSum,
    0,
    1,
  );
}

/** Similarity in a metric-specific range; higher is better. */
export function similarity(user: number[], character: number[], opts: ScoreOptions = {}): number {
  const p = preparePair(user, character, opts);
  switch (opts.metric ?? 'hybrid') {
    case 'cosine':
      return cosineMetric(p);
    case 'euclidean':
      return euclideanMetric(p);
    case 'pearson':
      return pearsonMetric(p);
    case 'centered-cosine':
      return centeredCosineMetric(p, opts);
    case 'hybrid':
      return hybridMetric(p);
    default:
      throw new Error(`unknown metric: ${opts.metric}`);
  }
}

function buildWeights(dims: number, opts: ScoreOptions): number[] {
  const w = new Array<number>(dims).fill(1);
  if (opts.weights) for (let i = 0; i < dims; i++) w[i] = opts.weights[i] ?? 1;
  if (opts.answeredAxes && opts.axisIds) {
    const answered = new Set(opts.answeredAxes);
    for (let i = 0; i < dims; i++) {
      const id = opts.axisIds[i] ?? '';
      if (!answered.has(id)) w[i] = (w[i] ?? 1) * UNANSWERED_AXIS_WEIGHT; // down-weight unknown axes
    }
  }
  return w;
}

function applyWeights(v: number[], w: number[]): number[] {
  return v.map((x, i) => x * Math.sqrt(w[i] ?? 1));
}

// ---------------------------------------------------------------------------
// contributions / explanations
// ---------------------------------------------------------------------------

export function contributionsFor(
  user: number[],
  character: number[],
  axisIds: string[],
  stats?: AxisStats,
): AxisContribution[] {
  const dims = axisIds.length;
  const mean = stats?.mean ?? new Array<number>(dims).fill(0);
  const out: AxisContribution[] = [];
  for (let i = 0; i < dims; i++) {
    const u = user[i] ?? 0;
    const c = character[i] ?? 0;
    const alignment = axisAlignment(u, c);
    // Centered product used as an explanation tie-break; not marginal score contribution.
    const centeredProduct = (u - (mean[i] ?? 0)) * (c - (mean[i] ?? 0));
    out.push({ axisId: axisIds[i] ?? '', user: u, character: c, alignment, contribution: centeredProduct });
  }
  return out;
}

export function topReasons(contribs: AxisContribution[], k = 3): AxisContribution[] {
  return contribs
    .slice()
    .sort((a, b) => {
      // prefer high alignment on axes where the character is notable
      const aScore = a.alignment * (0.5 + Math.abs(a.character) / (MAX_SCORE * 2));
      const bScore = b.alignment * (0.5 + Math.abs(b.character) / (MAX_SCORE * 2));
      if (bScore !== aScore) return bScore - aScore;
      return Math.abs(b.contribution) - Math.abs(a.contribution);
    })
    .slice(0, k);
}

// ---------------------------------------------------------------------------
// ranking
// ---------------------------------------------------------------------------

export interface MatchInput {
  userVector: number[];
  answeredAxes: string[];
  axisIds: string[];
  characters: Character[];
  metric?: Metric;
  /** Restrict ranked pool. */
  filter?: (c: Character) => boolean;
}

function scoreToSimilarity(score: number, metric: Metric): number {
  switch (metric) {
    case 'cosine':
    case 'pearson':
      return clamp((score + 1) / 2, 0, 1);
    case 'centered-cosine':
      return clamp((score + 1) / 2, 0, 1);
    case 'euclidean':
    case 'hybrid':
      return clamp(score, 0, 1);
    default:
      throw new Error(`unknown metric: ${metric}`);
  }
}

/** Highest raw similarity, ties broken by slug (the pre-familiarity best match). */
export function rawTopMatch(ranked: MatchResult[]): MatchResult {
  if (ranked.length === 0) throw new Error('No matchable characters available.');
  return ranked.reduce((best, result) =>
    result.similarity > best.similarity ||
    (result.similarity === best.similarity && result.character.slug < best.character.slug)
      ? result
      : best,
  );
}

/**
 * Select the best-known character whose raw similarity is close to the best
 * match. Familiarity cannot move the result outside the fixed relevance margin.
 */
export function pickFamiliarMatch(ranked: MatchResult[]): MatchResult {
  const top = rawTopMatch(ranked);
  const eligible = ranked
    .filter((result) => top.similarity - result.similarity <= FAMILIARITY_MATCH_MARGIN + 1e-9)
    .slice()
    .sort((a, b) => {
      const fameA = typeof a.character.fame === 'number' ? a.character.fame : 0.3;
      const fameB = typeof b.character.fame === 'number' ? b.character.fame : 0.3;
      if (fameB !== fameA) return fameB - fameA;
      if (b.similarity !== a.similarity) return b.similarity - a.similarity;
      return a.character.slug.localeCompare(b.character.slug);
    });
  return eligible[0]!;
}

/**
 * Display policy shared by ranked and shadow results: re-weight contributions
 * on unanswered axes, and cite only answered axes (unanswered fallback-0 axes
 * cannot "explain" a match; fall back to all when none are answered).
 */
function downWeightUnanswered(contribs: AxisContribution[], answered: Set<string>): AxisContribution[] {
  return contribs.map((c) =>
    answered.has(c.axisId) ? c : { ...c, contribution: c.contribution * UNANSWERED_AXIS_WEIGHT },
  );
}

function presentContributions(
  userVector: number[],
  characterVector: number[],
  axisIds: string[],
  stats: AxisStats,
  answered: Set<string>,
): { contributions: AxisContribution[]; topReasons: AxisContribution[] } {
  const contributions = downWeightUnanswered(contributionsFor(userVector, characterVector, axisIds, stats), answered);
  const answeredContribs = contributions.filter((c) => answered.has(c.axisId));
  const reasonsPool = answeredContribs.length > 0 ? answeredContribs : contributions;
  return { contributions, topReasons: topReasons(reasonsPool, 3) };
}

interface RankContext {
  userVector: number[];
  answeredAxes: string[];
  axisIds: string[];
  metric: Metric;
  stats: AxisStats;
  answered: Set<string>;
}

export function compareByScore(a: MatchResult, b: MatchResult): number {
  if (b.score !== a.score) return b.score - a.score;
  // deterministic tie-break: slug
  return a.character.slug.localeCompare(b.character.slug);
}

function scoreCharacter(character: Character, ctx: RankContext): MatchResult {
  const score = similarity(ctx.userVector, character.vector, {
    metric: ctx.metric,
    stats: ctx.stats,
    axisIds: ctx.axisIds,
    answeredAxes: ctx.answeredAxes,
  });
  const { contributions, topReasons: reasons } = presentContributions(
    ctx.userVector,
    character.vector,
    ctx.axisIds,
    ctx.stats,
    ctx.answered,
  );
  const normalizedScore = round(scoreToSimilarity(score, ctx.metric));
  return {
    character,
    score: normalizedScore,
    similarity: normalizedScore,
    contributions,
    topReasons: reasons,
  };
}

export function rankCharacters(input: MatchInput): MatchResult[] {
  const metric = input.metric ?? 'hybrid';
  const pool = input.characters.filter((c) => c.matchable).filter(input.filter ?? (() => true));
  const stats = axisStats(
    pool.map((c) => c.vector),
    input.axisIds.length,
  );
  const ctx: RankContext = {
    userVector: input.userVector,
    answeredAxes: input.answeredAxes,
    axisIds: input.axisIds,
    metric,
    stats,
    answered: new Set(input.answeredAxes),
  };
  return pool.map((character) => scoreCharacter(character, ctx)).sort(compareByScore);
}

// ---------------------------------------------------------------------------
// shadow / flawed twin
// ---------------------------------------------------------------------------

function inversionBonus(primary: Character, candidate: Character): number {
  const dims = primary.vector.length;
  if (dims === 0) return 0;
  let bonus = 0;
  for (let i = 0; i < dims; i++) {
    const p = primary.vector[i] ?? 0;
    const c = candidate.vector[i] ?? 0;
    const inverted = Math.sign(p) !== Math.sign(c) && Math.abs(p) >= 1 && Math.abs(c) >= 1;
    if (inverted) bonus += 1;
  }
  return bonus / dims;
}

export interface ShadowInput {
  primary: MatchResult;
  ranked: MatchResult[];
  userVector: number[];
  axisIds: string[];
  characters: Character[];
  answeredAxes?: string[];
}

interface ShadowContext {
  primaryChar: Character;
  userVector: number[];
  axisIds: string[];
  answeredAxes?: string[];
  answered: Set<string>;
  stats: AxisStats;
}

function shadowScore(candidate: Character, ctx: ShadowContext): { simUser: number; inv: number; combined: number } {
  const simUser = similarity(ctx.userVector, candidate.vector, {
    metric: 'hybrid',
    stats: ctx.stats,
    axisIds: ctx.axisIds,
    answeredAxes: ctx.answeredAxes,
  });
  const simPrimary = similarity(ctx.primaryChar.vector, candidate.vector, {
    metric: 'hybrid',
    stats: ctx.stats,
    axisIds: ctx.axisIds,
    answeredAxes: ctx.answeredAxes,
  });
  const inv = inversionBonus(ctx.primaryChar, candidate);
  const flawedBonus = candidate.flawedTwin ? 0.1 : 0;
  return { simUser, inv, combined: 0.45 * simUser + 0.35 * simPrimary + 0.2 * inv + flawedBonus };
}

function curatedShadow(ctx: ShadowContext, ranked: MatchResult[], bySlug: Map<string, Character>): MatchResult | null {
  const slug = ctx.primaryChar.shadowTwin;
  if (!slug || slug === ctx.primaryChar.slug) return null;
  const curated = bySlug.get(slug);
  if (!curated || !curated.matchable) return null;
  const inRanked = ranked.find((r) => r.character.slug === slug);
  const { simUser, combined } = shadowScore(curated, ctx);
  // With the shared stats, inRanked's similarity/contributions/topReasons
  // equal what the constructed branch would compute.
  if (inRanked) return { ...inRanked, score: round(combined) };
  const { contributions, topReasons: reasons } = presentContributions(
    ctx.userVector,
    curated.vector,
    ctx.axisIds,
    ctx.stats,
    ctx.answered,
  );
  return {
    character: curated,
    score: round(combined),
    similarity: round(scoreToSimilarity(simUser, 'hybrid')),
    contributions,
    topReasons: reasons,
  };
}

function algorithmicShadow(ctx: ShadowContext, characters: Character[]): MatchResult | null {
  // exclude identical-vector duplicates: a shadow must differ from the primary,
  // not just carry a different slug
  const primaryKey = ctx.primaryChar.vector.join(',');
  const matchable = characters.filter(
    (c) => c.matchable && c.slug !== ctx.primaryChar.slug && c.vector.join(',') !== primaryKey,
  );
  if (matchable.length === 0) return null;

  const scored = matchable.map((candidate) => {
    const { simUser, inv, combined } = shadowScore(candidate, ctx);
    const { contributions, topReasons: reasons } = presentContributions(
      ctx.userVector,
      candidate.vector,
      ctx.axisIds,
      ctx.stats,
      ctx.answered,
    );
    return {
      character: candidate,
      score: round(combined),
      similarity: round(clamp(simUser, 0, 1)),
      contributions,
      topReasons: reasons,
      inv,
    } satisfies MatchResult & { inv: number };
  });

  // a shadow twin should carry at least one sharply inverted axis when any such candidate exists
  const inverted = scored.filter((s) => s.inv > 0);
  const pool = inverted.length > 0 ? inverted : scored;
  pool.sort(compareByScore);
  const best = pool[0] ?? null;
  if (!best) return null;
  const { inv: _inv, ...rest } = best;
  return rest;
}

/**
 * Shadow/flawed twin: shares your strongest traits but carries at least one
 * sharply inverted axis. Curated `shadowTwin` wins; otherwise computed.
 * `answeredAxes` (optional) is used exactly as in rankCharacters: unanswered
 * axes are down-weighted in similarity and excluded from the explanations.
 */
export function findShadowTwin(input: ShadowInput): MatchResult | null {
  const { primary, ranked, userVector, axisIds, characters, answeredAxes } = input;
  const bySlug = new Map(characters.map((c) => [c.slug, c]));
  // One population for every similarity computed here, matching the pool
  // rankCharacters scores against (the full matchable set, no filter), so a
  // character gets the same hybrid similarity in both places.
  const ctx: ShadowContext = {
    primaryChar: primary.character,
    userVector,
    axisIds,
    answeredAxes,
    answered: new Set(answeredAxes ?? []),
    stats: axisStats(
      characters.filter((c) => c.matchable).map((c) => c.vector),
      axisIds.length,
    ),
  };
  return curatedShadow(ctx, ranked, bySlug) ?? algorithmicShadow(ctx, characters);
}

// ---------------------------------------------------------------------------
// iconic companion (display extra)
// ---------------------------------------------------------------------------

/**
 * Best-known character among the user's closest matches. This never affects
 * the primary: it is a second, familiar face for the result screen. Candidates
 * are the closest `topN` by score, then with `excludeSlugs` (the primary and shadow) removed,
 * so the "ten closest matches" wording counts the excluded primary/shadow too.
 * Highest fame wins; score then slug break ties. Returns null when the best
 * candidate is below `minFame`, so a deep-lore cast is not labelled "iconic".
 */
export function findIconicCompanion(
  ranked: MatchResult[],
  excludeSlugs: string[] = [],
  topN: number = ICONIC_TOP_N,
  minFame: number = ICONIC_MIN_FAME,
): MatchResult | null {
  const excluded = new Set(excludeSlugs);
  const pool = ranked
    .slice()
    .sort(compareByScore)
    .slice(0, Math.max(0, topN))
    .filter((r) => !excluded.has(r.character.slug));
  let best: MatchResult | null = null;
  for (const r of pool) {
    if (!best) {
      best = r;
      continue;
    }
    const fame = typeof r.character.fame === 'number' ? r.character.fame : 0.3;
    const bestFame = typeof best.character.fame === 'number' ? best.character.fame : 0.3;
    if (fame > bestFame || (fame === bestFame && r.score > best.score)) best = r;
  }
  if (!best) return null;
  const fame = typeof best.character.fame === 'number' ? best.character.fame : 0.3;
  return fame >= minFame ? best : null;
}

// ---------------------------------------------------------------------------
// top-level API
// ---------------------------------------------------------------------------

export interface MatchArgs {
  answers: Answer[];
  questions: Question[];
  axisIds: string[];
  characters: Character[];
  metric?: Metric;
  /**
   * Skip the shadow twin (odds simulation only). The primary is unaffected;
   * the extra is expensive per run and the simulation only needs the primary.
   */
  skipExtras?: boolean;
}

export function match(args: MatchArgs): MatchOutput {
  const metric = args.metric ?? 'hybrid';
  // buildUserVector dedupes by questionId (last wins), so duplicate ids in a
  // hand-crafted share link cannot inflate the weighted average / counts.
  const built = buildUserVector(args.answers, args.questions, args.axisIds, 0);

  const ranked = rankCharacters({
    userVector: built.vector,
    answeredAxes: built.answeredAxes,
    axisIds: args.axisIds,
    characters: args.characters,
    metric,
  });

  // A zero-variance AND zero-mean vector (all-neutral) has Pearson 0 against
  // every character; under hybrid its only signal is vector norm (the
  // Euclidean term would favour the flattest characters), which is not a
  // personality signal. Use a curated everyman pool instead of letting fame
  // and slug order pick an arbitrary result. A constant NON-zero vector still
  // carries magnitude (Euclidean term ranks it), so it is not "neutral".
  const isAllNeutral = isNeutralProfile(built.vector);
  const neutralPool = isAllNeutral ? ranked.filter((r) => NEUTRAL_SLUGS.includes(r.character.slug)) : [];

  const primary = pickFamiliarMatch(neutralPool.length > 0 ? neutralPool : ranked);
  if (!primary) {
    throw new Error('No matchable characters available.');
  }

  // Keep the chosen primary first for consumers; the rest stay score-ordered.
  const ordered = primary === ranked[0] ? ranked : [primary, ...ranked.filter((r) => r !== primary)];

  const shadowTwin = args.skipExtras
    ? null
    : findShadowTwin({
        primary,
        ranked: ordered,
        userVector: built.vector,
        axisIds: args.axisIds,
        characters: args.characters,
        answeredAxes: built.answeredAxes,
      });

  return {
    userVector: built.vector.map((x) => round(x)),
    answeredAxes: built.answeredAxes,
    ranked: ordered,
    primary,
    shadowTwin,
    metric,
    answeredCount: built.answeredCount,
  };
}
