/**
 * Dynamic match explanations, bilingual (Farsi + English).
 * Reads per-axis contributions; names axes and poles shared by user and character.
 */
import { AXES, axisById } from '../data/axes';
import { isNeutralProfile, topReasons } from './matching';
import type { AxisContribution, Character, MatchResult } from './types';

export interface Bilingual {
  en: string;
  fa: string;
}

export function poleFor(value: number, axisId: string, lang: 'en' | 'fa'): string {
  const axis = axisById(axisId);
  if (!axis) return '';
  const pos = lang === 'fa' ? axis.positiveFa : axis.positiveEn;
  const neg = lang === 'fa' ? axis.negativeFa : axis.negativeEn;
  if (value >= 0.25) return pos;
  if (value <= -0.25) return neg;
  return lang === 'fa' ? 'متعادل' : 'balanced';
}

export function axisName(axisId: string, lang: 'en' | 'fa'): string {
  const axis = axisById(axisId);
  if (!axis) return axisId;
  return lang === 'fa' ? axis.nameFa : axis.nameEn;
}

/**
 * Pole label for one axis using the character's own score (the share card's
 * trait list). Balanced scores render the localized 'balanced' label; an
 * unknown axis yields '' (from `poleFor`), never a pole.
 */
export function characterPoleLabel(character: Character, axisId: string, lang: 'en' | 'fa'): string {
  const idx = AXES.findIndex((x) => x.id === axisId);
  return poleFor(character.vector[idx] ?? 0, axisId, lang);
}

/** Top-N highest-magnitude user traits; neutral axes (|value| < 0.25) are excluded, so a balanced profile yields none. */
export function topUserTraits(userVector: number[], k = 3): { axisId: string; value: number }[] {
  return AXES.map((a, i) => ({ axisId: a.id, value: userVector[i] ?? 0 }))
    .filter((t) => Math.abs(t.value) >= 0.25)
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
    .slice(0, k);
}

/** A reason is shown only when user and character lean toward the same pole. */
export function isSharedDirection(r: AxisContribution): boolean {
  return Math.sign(r.user) === Math.sign(r.character) && Math.abs(r.user) >= 0.25 && Math.abs(r.character) >= 0.25;
}

export function sharedReasons(match: MatchResult, k = 3): AxisContribution[] {
  // Filter every contribution before taking the top k: a shared axis ranked
  // below the top three must still be found, or the UI falsely says none lines up.
  return topReasons(match.contributions.filter(isSharedDirection), k);
}

/** Build a human-readable explanation for a match. */
export function explainMatch(match: MatchResult, k = 3): Bilingual {
  const nameEn = match.character.name.en;
  const nameFa = match.character.name.fa;
  const chosen = sharedReasons(match, k);

  if (isNeutralProfile(match.contributions.map((c) => c.user))) {
    return {
      en: `You matched ${nameEn} on a balanced profile across all axes.`,
      fa: `بر اساس نمایه‌ی متعادل شما در همه‌ی محورها، ${nameFa} همتای شماست.`,
    };
  }

  if (chosen.length === 0) {
    return {
      en: `You matched ${nameEn}, but no single axis lines up closely; the match rests on your overall balance across all axes.`,
      fa: `شما با ${nameFa} همتا شدید، اما هیچ محور واحدی به‌دقت هم‌راستا نیست؛ این تطبیق بر مبنای تعادل کلی شما در همه‌ی محورها است.`,
    };
  }

  const enParts = chosen.map((r) => reasonPhrase(r, nameEn, 'en'));
  const faParts = chosen.map((r) => reasonPhrase(r, nameFa, 'fa'));

  const enIntro = `You matched ${nameEn}. `;
  const faIntro = `همتای شما ${nameFa} است. `;

  return {
    en: enIntro + enParts.join(' '),
    fa: faIntro + faParts.join(' '),
  };
}

function reasonPhrase(r: AxisContribution, name: string, lang: 'en' | 'fa'): string {
  const axis = axisById(r.axisId);
  const axName = lang === 'fa' ? (axis?.nameFa ?? r.axisId) : (axis?.nameEn ?? r.axisId);
  const pole = poleFor(r.character, r.axisId, lang);

  if (lang === 'fa') {
    return `شما و ${name} هر دو در محور «${axName}» گرایش به «${pole}» دارید.`;
  }
  return `You and ${name} both lean toward "${pole}" on ${axName}.`;
}

/** Shadow-twin explanation: what you share and which axis flips. */
export function explainShadow(primary: MatchResult, shadow: MatchResult): Bilingual {
  // find the contrasting axis; only consider axes that actually differ.
  // prefer a genuine sign inversion (opposite poles); fall back to largest difference.
  let bestAny: { axisId: string; diff: number; p: number; s: number; inverted: boolean } | null = null;
  let bestInverted: { axisId: string; diff: number; p: number; s: number; inverted: boolean } | null = null;
  const dims = primary.character.vector.length;
  for (let i = 0; i < dims; i++) {
    const p = primary.character.vector[i] ?? 0;
    const s = shadow.character.vector[i] ?? 0;
    const diff = Math.abs(p - s);
    if (diff <= 0) continue; // no contrasting axis
    const inverted = Math.sign(p) !== Math.sign(s) && Math.abs(p) >= 1 && Math.abs(s) >= 1;
    const rec = { axisId: AXES[i]?.id ?? '', diff, p, s, inverted };
    if (!bestAny || diff > bestAny.diff) bestAny = rec;
    if (inverted && (!bestInverted || diff > bestInverted.diff)) bestInverted = rec;
  }
  const best = bestInverted ?? bestAny;
  if (!best) {
    // Identical vectors: there is no axis to call contrasting, so do not claim
    // one. Say plainly that this is a close echo, not a flawed counterpart.
    return {
      en: `${shadow.character.name.en} mirrors your profile almost exactly; no axis is sharply inverted, so this is a close echo rather than a flawed counterpart.`,
      fa: `${shadow.character.name.fa} تقریباً آینه‌ی نمایه‌ی شماست؛ هیچ محوری به‌شدت وارونه نیست، پس این یک پژواک نزدیک است نه همتایی معیوب.`,
    };
  }
  const inverted = best.inverted;

  // Cite another axis only when user and shadow actually share its pole.
  const shared = topReasons(
    shadow.contributions.filter((t) => t.axisId !== best.axisId && isSharedDirection(t)),
    1,
  )[0];
  const sharedEn = shared ? axisName(shared.axisId, 'en') : '';
  const sharedFa = shared ? axisName(shared.axisId, 'fa') : '';

  const flipEn = axisName(best.axisId, 'en');
  const flipFa = axisName(best.axisId, 'fa');

  const enContrast = inverted ? `flips the axis "${flipEn}"` : `differs on the axis "${flipEn}"`;
  const faContrast = inverted ? `در محور «${flipFa}» جهتی وارونه دارد` : `در محور «${flipFa}» تفاوت دارد`;
  const nameEn = shadow.character.name.en;
  const nameFa = shadow.character.name.fa;

  return shared
    ? {
        en: `${nameEn} shares ${sharedEn} with you but ${enContrast}, making them a flawed shadow of your profile.`,
        fa: `${nameFa} در محور «${sharedFa}» با شما هم‌سو است، اما ${faContrast} و از این رو سایه‌ای معیوب از شخصیت شما به شمار می‌آید.`,
      }
    : {
        en: `${nameEn} ${enContrast}, making them a flawed shadow of your profile.`,
        fa: `${nameFa} ${faContrast} و از این رو سایه‌ای معیوب از شخصیت شما به شمار می‌آید.`,
      };
}
