/**
 * Dataset validation. Run in CI. Fails on schema errors, dangling references,
 * out-of-range vectors, out-of-range fame, duplicate slugs, banned em-dash in
 * our prose (every English and Farsi prose field), or too few characters.
 */
import { AXES, AXIS_COUNT } from '../src/data/axes';
import { CHARACTERS } from '../src/data/characters';
import { QUESTIONS } from '../src/data/questions';
import { CREST_KEYS, MAX_SCORE } from '../src/core/types';
import { NEUTRAL_SLUGS } from '../src/core/matching';
import { BANNED_DASH } from '../src/core/prose';

const errors: string[] = [];

const axisIds = new Set(AXES.map((a) => a.id));
const slugs = new Set<string>();
const matchableSlugs = new Set<string>();

const KINDS = new Set([
  'elf',
  'mortal',
  'hobbit',
  'dwarf',
  'maia',
  'vala',
  'orc',
  'ent',
  'half-elf',
  'dragon',
  'wraith',
  'beast',
  'other',
]);
const ERAS = new Set(['years-of-trees', 'first-age', 'second-age', 'third-age', 'mythic']);
const CREST_KEY_SET = new Set<string>(CREST_KEYS);

function checkProse(where: string, s: string | undefined): void {
  if (!s) return;
  if (BANNED_DASH.test(s)) errors.push(`${where}: banned dash character in prose`);
}

function checkRequiredProse(where: string, s: string | undefined): void {
  if (!s?.trim()) errors.push(`${where}: required prose missing`);
  checkProse(where, s);
}

// axes
if (AXIS_COUNT < 8 || AXIS_COUNT > 12) errors.push(`AXIS_COUNT=${AXIS_COUNT}, want 8-12`);
if (axisIds.size !== AXES.length) errors.push('duplicate axis id');
for (const a of AXES) {
  if (!a.id) errors.push('axis missing id');
  else if (!/^[a-z][a-z0-9_]*$/.test(a.id)) errors.push(`axis ${a.id}: invalid id`);
  checkRequiredProse(`axis ${a.id} nameEn`, a.nameEn);
  checkRequiredProse(`axis ${a.id} nameFa`, a.nameFa);
  checkRequiredProse(`axis ${a.id} descriptionEn`, a.descriptionEn);
  checkRequiredProse(`axis ${a.id} descriptionFa`, a.descriptionFa);
  checkRequiredProse(`axis ${a.id} positiveEn`, a.positiveEn);
  checkRequiredProse(`axis ${a.id} positiveFa`, a.positiveFa);
  checkRequiredProse(`axis ${a.id} negativeEn`, a.negativeEn);
  checkRequiredProse(`axis ${a.id} negativeFa`, a.negativeFa);
}

// questions
const questionIds = new Set<string>();
for (const q of QUESTIONS) {
  if (!q.id?.trim()) errors.push('question missing id');
  else if (!/^[a-z][a-z0-9-]*$/i.test(q.id)) errors.push(`question ${q.id}: invalid id`);
  if (questionIds.has(q.id)) errors.push(`duplicate question id '${q.id}'`);
  questionIds.add(q.id);
  if (!axisIds.has(q.axis)) errors.push(`question ${q.id}: unknown axis '${q.axis}'`);
  if (q.direction !== 1 && q.direction !== -1) errors.push(`question ${q.id}: bad direction`);
  if (q.weight !== undefined && (typeof q.weight !== 'number' || !Number.isFinite(q.weight) || q.weight <= 0))
    errors.push(`question ${q.id}: weight must be a positive finite number`);
  if (!q.text.en || !q.text.fa) errors.push(`question ${q.id}: missing bilingual text`);
  checkProse(`question ${q.id} textEn`, q.text.en);
  checkProse(`question ${q.id} textFa`, q.text.fa);
}
// every axis must have four questions, balanced two per pole
for (const a of AXES) {
  const axisQuestions = QUESTIONS.filter((q) => q.axis === a.id);
  const positive = axisQuestions.filter((q) => q.direction === 1).length;
  const negative = axisQuestions.filter((q) => q.direction === -1).length;
  if (axisQuestions.length !== 4) errors.push(`axis ${a.id}: ${axisQuestions.length} question(s), want 4`);
  if (positive !== 2 || negative !== 2)
    errors.push(`axis ${a.id}: ${positive} positive / ${negative} negative questions, want 2 / 2`);
}

// characters
for (const c of CHARACTERS) {
  const w = `character ${c.slug}`;
  if (!c.slug) errors.push(`${w}: missing slug`);
  else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(c.slug)) errors.push(`${w}: invalid slug`);
  if (slugs.has(c.slug)) errors.push(`${w}: duplicate slug`);
  slugs.add(c.slug);
  if (c.matchable) matchableSlugs.add(c.slug);

  if (!c.name?.en || !c.name?.fa) errors.push(`${w}: name.en/fa required`);
  // title may be empty (Tolkien Gateway has no Titles value for this character), but must exist
  if (typeof c.title?.en !== 'string' || typeof c.title?.fa !== 'string')
    errors.push(`${w}: title.en/fa must be strings`);
  if (!KINDS.has(c.kind)) errors.push(`${w}: bad kind '${c.kind}'`);
  if (!c.ardaUrl) errors.push(`${w}: ardaUrl must be https`);
  else {
    try {
      const url = new URL(c.ardaUrl);
      if (url.protocol !== 'https:' || !url.hostname) errors.push(`${w}: ardaUrl must be https`);
    } catch {
      errors.push(`${w}: ardaUrl must be a valid https URL`);
    }
  }
  if (!ERAS.has(c.era)) errors.push(`${w}: bad era '${c.era}'`);
  if (!c.crest || !CREST_KEY_SET.has(c.crest)) errors.push(`${w}: crest '${c.crest}' missing or unknown`);
  if (typeof c.appearedInFirstAge !== 'boolean') errors.push(`${w}: appearedInFirstAge must be boolean`);
  if (typeof c.matchable !== 'boolean') errors.push(`${w}: matchable must be boolean`);
  if (c.flawedTwin !== undefined && typeof c.flawedTwin !== 'boolean') errors.push(`${w}: flawedTwin must be boolean`);
  // fame breaks close-match ties; a typo like 5 or -1
  // would silently distort every score, so validate its range when present.
  if (c.fame !== undefined && (typeof c.fame !== 'number' || !Number.isFinite(c.fame) || c.fame < 0 || c.fame > 1))
    errors.push(`${w}: fame must be a finite number in [0,1], got ${c.fame}`);

  if (
    !Array.isArray(c.houseColors) ||
    c.houseColors.length !== 2 ||
    !/^#[0-9a-fA-F]{6}$/.test(c.houseColors[0] ?? '') ||
    !/^#[0-9a-fA-F]{6}$/.test(c.houseColors[1] ?? '')
  ) {
    errors.push(`${w}: houseColors must be two #RRGGBB`);
  }

  if (!Array.isArray(c.vector) || c.vector.length !== AXIS_COUNT)
    errors.push(`${w}: vector length ${c.vector?.length}, want ${AXIS_COUNT}`);
  else
    for (let i = 0; i < c.vector.length; i++) {
      // typeof first: a null/undefined cell must error, not silently become 0
      const v = c.vector[i];
      if (typeof v !== 'number' || !Number.isInteger(v) || v < -MAX_SCORE || v > MAX_SCORE)
        errors.push(`${w}: vector[${i}]=${v} out of [-${MAX_SCORE},${MAX_SCORE}] integer`);
    }

  checkProse(`${w} nameEn`, c.name?.en);
  checkProse(`${w} nameFa`, c.name?.fa);
  checkProse(`${w} titleEn`, c.title?.en);
  checkProse(`${w} titleFa`, c.title?.fa);
}

// everyman pool references
for (const slug of NEUTRAL_SLUGS) {
  if (!slugs.has(slug)) errors.push(`NEUTRAL_SLUGS '${slug}' not found`);
  else if (!matchableSlugs.has(slug)) errors.push(`NEUTRAL_SLUGS '${slug}' not matchable`);
}

// shadowTwin references
for (const c of CHARACTERS) {
  if (c.shadowTwin) {
    if (!slugs.has(c.shadowTwin)) errors.push(`character ${c.slug}: shadowTwin '${c.shadowTwin}' not found`);
    else if (c.shadowTwin === c.slug) errors.push(`character ${c.slug}: shadowTwin self-reference`);
    else if (c.matchable && !matchableSlugs.has(c.shadowTwin))
      errors.push(`character ${c.slug}: shadowTwin '${c.shadowTwin}' not matchable`);
    else {
      const target = CHARACTERS.find((x) => x.slug === c.shadowTwin);
      if (target && target.vector.join(',') === c.vector.join(','))
        errors.push(`character ${c.slug}: shadowTwin '${c.shadowTwin}' has an identical vector`);
    }
  }
}

// pool requirements
const matchable = CHARACTERS.filter((c) => c.matchable);
const fa = matchable.filter((c) => c.appearedInFirstAge);
if (matchable.length < 80) errors.push(`only ${matchable.length} matchable characters, want >=80`);
if (matchable.length > 160) errors.push(`${matchable.length} matchable characters, want <=160`);
if (fa.length < 5) errors.push(`only ${fa.length} First Age matchable characters`);

// ---- report ----
const counts = {
  total: CHARACTERS.length,
  matchable: matchable.length,
  firstAgeAppearanceMatchable: fa.length,
  withShadowTwin: CHARACTERS.filter((c) => c.shadowTwin).length,
  axes: AXIS_COUNT,
  questions: QUESTIONS.length,
};

if (errors.length) {
  console.error('\nERRORS:');
  for (const e of errors) console.error('  - ' + e);
  console.error(`\n${errors.length} error(s).`);
  process.exit(1);
}
console.log('\nDataset OK.');
console.log(JSON.stringify(counts, null, 2));
