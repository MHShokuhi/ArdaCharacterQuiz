/**
 * Monte Carlo odds for the primary match.
 *
 * Usage: npm run odds -- [runs]
 * Default: 100000 uniform random answer sets.
 *
 * The simulation goes through match(), so the published odds come from the
 * exact production path, including the bounded familiarity selection.
 * The shadow twin is skipped per run because the odds only need the primary.
 *
 * Prints a Markdown table for every matchable character plus a summary.
 */
import { AXIS_IDS } from '../src/data/axes';
import { MATCHABLE_CHARACTERS } from '../src/data/characters';
import { QUESTIONS } from '../src/data/questions';
import { FAMILIARITY_MATCH_MARGIN, match } from '../src/core/matching';
import type { Answer, AnswerValue } from '../src/core/types';
import { mulberry32 } from './mulberry32';

const requested = Number(process.argv[2] ?? 100_000);
const runs = Number.isFinite(requested) && requested > 0 ? Math.floor(requested) : 100_000;
const rand = mulberry32(0x5eed1234);
const counts = new Map<string, number>();
let lossTotal = 0;

for (let i = 0; i < runs; i++) {
  const answers: Answer[] = QUESTIONS.map((q) => ({
    questionId: q.id,
    value: (Math.floor(rand() * 5) - 2) as AnswerValue,
  }));
  const out = match({
    answers,
    questions: QUESTIONS,
    axisIds: AXIS_IDS,
    characters: MATCHABLE_CHARACTERS,
    metric: 'hybrid',
    skipExtras: true,
  });
  const bestSimilarity = Math.max(...out.ranked.map((r) => r.similarity));
  lossTotal += bestSimilarity - out.primary.similarity;
  const slug = out.primary.character.slug;
  counts.set(slug, (counts.get(slug) ?? 0) + 1);
}

const rows = MATCHABLE_CHARACTERS.map((c) => {
  const count = counts.get(c.slug) ?? 0;
  return {
    name: c.name.en,
    slug: c.slug,
    fame: c.fame ?? 0.3,
    count,
    share: count / runs,
  };
}).sort((a, b) => b.share - a.share || a.slug.localeCompare(b.slug));

const max = rows[0];
const min = rows[rows.length - 1];
const zero = rows.filter((r) => r.count === 0);
const below = (threshold: number) => rows.filter((r) => r.share < threshold).length;
const top = (n: number) => rows.slice(0, n).reduce((s, r) => s + r.share, 0);
const entropy = -rows.reduce((s, r) => s + (r.share > 0 ? r.share * Math.log2(r.share) : 0), 0);

console.log(`Runs: ${runs.toLocaleString('en-US')} uniform answer sets`);
console.log('');
console.log('| Rank | Character | Slug | Fame | Share | 1 in |');
console.log('| ---: | --- | --- | ---: | ---: | ---: |');
rows.forEach((r, i) => {
  const inv = r.share > 0 ? (1 / r.share).toFixed(0) : 'never';
  console.log(
    `| ${i + 1} | ${r.name} | \`${r.slug}\` | ${r.fame.toFixed(2)} | ${(r.share * 100).toFixed(3)}% | ${inv} |`,
  );
});
console.log('');
console.log(`Top: ${max?.name ?? 'n/a'} ${((max?.share ?? 0) * 100).toFixed(3)}%`);
console.log(`Bottom: ${min?.name ?? 'n/a'} ${((min?.share ?? 0) * 100).toFixed(3)}%`);
console.log(`Characters at 0%: ${zero.length}`);
console.log(`Below 0.1%: ${below(0.001)}`);
console.log(`Below 0.25%: ${below(0.0025)}`);
console.log(`Below 0.5%: ${below(0.005)}`);
console.log(`Top 10 share: ${(top(10) * 100).toFixed(1)}%`);
console.log(`Top 20 share: ${(top(20) * 100).toFixed(1)}%`);
console.log(`Entropy: ${entropy.toFixed(3)} bits`);
console.log(`Effective cast: ${(2 ** entropy).toFixed(1)}`);
console.log(`Familiarity margin: ${FAMILIARITY_MATCH_MARGIN}`);
console.log(`Average similarity loss from best match: ${(lossTotal / runs).toFixed(3)}`);
