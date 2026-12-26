import { describe, it, expect } from 'vitest';
import { match } from '../src/core/matching';
import {
  explainMatch,
  explainShadow,
  isSharedDirection,
  sharedReasons,
  topUserTraits,
  poleFor,
  axisName,
} from '../src/core/explain';
import { AXES, AXIS_IDS } from '../src/data/axes';
import { CHARACTERS } from '../src/data/characters';
import { QUESTIONS } from '../src/data/questions';

function fullMatch(value: 1 | -1 | 2 | -2 = 1) {
  const answers = QUESTIONS.map((q) => ({ questionId: q.id, value }));
  return match({ answers, questions: QUESTIONS, axisIds: AXIS_IDS, characters: CHARACTERS });
}

describe('explain', () => {
  it('produces bilingual explanation referencing the character', () => {
    const out = fullMatch(1);
    const ex = explainMatch(out.primary, 3);
    expect(ex.en).toContain(out.primary.character.name.en);
    expect(ex.fa).toContain(out.primary.character.name.fa);
    expect(ex.en.length).toBeGreaterThan(0);
    expect(ex.fa.length).toBeGreaterThan(0);
  });
  it('topUserTraits picks strongest', () => {
    const top = topUserTraits([0.1, 1.9, -1.8, 0, 0, 0, 0, 0, 0, 0], 2);
    expect(top[0]!.value).toBe(1.9);
    expect(top).toHaveLength(2);
  });
  it('topUserTraits excludes neutral axes below the 0.25 threshold', () => {
    expect(topUserTraits(new Array(AXIS_IDS.length).fill(0), 3)).toEqual([]);
    const top = topUserTraits([0.24, 2, -0.1, 0, 0, 0, 0, 0, 0, 0, 0, 0], 3);
    expect(top.map((t) => t.axisId)).toEqual([AXIS_IDS[1]]);
    // exactly at the threshold counts as a trait
    expect(topUserTraits([0.25, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 3)).toHaveLength(1);
  });
  it('poleFor and isSharedDirection use the inclusive 0.25 boundary', () => {
    const id = AXIS_IDS[0]!;
    const pos = AXES[0]!.positiveEn;
    const neg = AXES[0]!.negativeEn;
    expect(poleFor(0.25, id, 'en')).toBe(pos);
    expect(poleFor(-0.25, id, 'en')).toBe(neg);
    expect(poleFor(0.24, id, 'en')).toBe('balanced');
    expect(poleFor(-0.24, id, 'en')).toBe('balanced');
    expect(isSharedDirection({ axisId: id, user: 0.25, character: 0.25, alignment: 1, contribution: 0 })).toBe(true);
    expect(isSharedDirection({ axisId: id, user: -0.25, character: -0.25, alignment: 1, contribution: 0 })).toBe(true);
    expect(isSharedDirection({ axisId: id, user: 0.24, character: 2, alignment: 1, contribution: 0 })).toBe(false);
  });
  it('poleFor bilingual', () => {
    expect(poleFor(1, 'mercy_vs_vengeance', 'en').length).toBeGreaterThan(0);
    expect(poleFor(-1, 'mercy_vs_vengeance', 'fa').length).toBeGreaterThan(0);
    expect(poleFor(0, 'mercy_vs_vengeance', 'en')).toBe('balanced');
  });
  it('axisName bilingual', () => {
    expect(axisName('hope_vs_doom', 'en')).toContain('Hope');
    expect(axisName('hope_vs_doom', 'fa').length).toBeGreaterThan(0);
  });
  it('explainMatch names shared poles in both languages', () => {
    const out = fullMatch(1);
    const shared = { axisId: 'mercy_vs_vengeance', user: 2, character: 2, alignment: 1, contribution: 1 };
    const crafted = { ...out.primary, contributions: [shared], topReasons: [shared] };
    const ex = explainMatch(crafted, 3);
    expect(ex.en).toContain(axisName('mercy_vs_vengeance', 'en'));
    expect(ex.en).toContain('"Mercy"');
    expect(ex.fa).toContain(axisName('mercy_vs_vengeance', 'fa'));
    expect(ex.fa).toContain('«');
  });
  it('explainShadow names a flipped axis', () => {
    const out = fullMatch(1);
    expect(out.shadowTwin).not.toBeNull();
    const ex = explainShadow(out.primary, out.shadowTwin!);
    expect(ex.en.length).toBeGreaterThan(0);
    expect(ex.fa.length).toBeGreaterThan(0);
    // the flipped axis must actually be named, and the shared trait must not
    // be the same axis the sentence says is flipped
    const p = out.primary.character.vector;
    const s = out.shadowTwin!.character.vector;
    let best: { axisId: string; diff: number; inverted: boolean } | null = null;
    let bestInverted: { axisId: string; diff: number; inverted: boolean } | null = null;
    for (let i = 0; i < p.length; i++) {
      const diff = Math.abs((p[i] ?? 0) - (s[i] ?? 0));
      if (diff <= 0) continue;
      const inverted =
        Math.sign(p[i] ?? 0) !== Math.sign(s[i] ?? 0) && Math.abs(p[i] ?? 0) >= 1 && Math.abs(s[i] ?? 0) >= 1;
      const rec = { axisId: AXIS_IDS[i]!, diff, inverted };
      if (!best || diff > best.diff) best = rec;
      if (inverted && (!bestInverted || diff > bestInverted.diff)) bestInverted = rec;
    }
    const flip = bestInverted ?? best;
    expect(flip).not.toBeNull();
    const flipName = axisName(flip!.axisId, 'en');
    expect(ex.en).toContain(`"${flipName}"`);
    expect(ex.en).not.toContain(`shares ${flipName} with you`);
  });
  it('explainShadow omits shared trait when every reason is the flipped axis', () => {
    const out = fullMatch(1);
    expect(out.shadowTwin).not.toBeNull();
    // The shadow's only top reason IS the flipped axis; no other shared axis is listed.
    const p = out.primary.character.vector;
    const s = out.shadowTwin!.character.vector;
    let best: { axisId: string; diff: number; inverted: boolean } | null = null;
    let bestInverted: { axisId: string; diff: number; inverted: boolean } | null = null;
    for (let i = 0; i < p.length; i++) {
      const diff = Math.abs((p[i] ?? 0) - (s[i] ?? 0));
      if (diff <= 0) continue;
      const inverted =
        Math.sign(p[i] ?? 0) !== Math.sign(s[i] ?? 0) && Math.abs(p[i] ?? 0) >= 1 && Math.abs(s[i] ?? 0) >= 1;
      const rec = { axisId: AXIS_IDS[i]!, diff, inverted };
      if (!best || diff > best.diff) best = rec;
      if (inverted && (!bestInverted || diff > bestInverted.diff)) bestInverted = rec;
    }
    const flip = bestInverted ?? best;
    expect(flip).not.toBeNull();
    const degenerate = {
      ...out.shadowTwin!,
      contributions: out.shadowTwin!.contributions.filter((r) => r.axisId === flip!.axisId),
    };
    const ex = explainShadow(out.primary, degenerate);
    expect(ex.en).toMatch(/flips the axis|differs on the axis/);
    expect(ex.en).not.toContain(' shares ');
    expect(ex.fa).toMatch(/وارونه دارد|تفاوت دارد/);
    expect(ex.fa).not.toContain('هم‌سو با شما');
  });
  it('explainShadow requires actual shared direction for a named shared axis', () => {
    const out = fullMatch(1);
    expect(out.shadowTwin).not.toBeNull();
    const shadow = out.shadowTwin!;
    const p = out.primary.character.vector;
    const s = shadow.character.vector;
    let contrastAxis = -1;
    for (let i = 0; i < p.length; i++) {
      if (Math.abs((p[i] ?? 0) - (s[i] ?? 0)) > 0) {
        contrastAxis = i;
        break;
      }
    }
    expect(contrastAxis).toBeGreaterThanOrEqual(0);
    const contrastId = AXIS_IDS[contrastAxis]!;
    const sharedAxis = AXIS_IDS.find((id) => id !== contrastId)!;
    const degenerate = {
      ...shadow,
      topReasons: [{ axisId: sharedAxis, user: 0, character: 0, alignment: 1, contribution: 0 }],
    };
    const ex = explainShadow(out.primary, degenerate);
    expect(ex.en).not.toContain(' shares ');
    expect(ex.en).not.toContain(axisName(sharedAxis, 'en') + ' with you');
  });
  it('explainShadow cites the strongest shared axis, not the first in axis order', () => {
    const out = fullMatch(1);
    const dims = AXIS_IDS.length;
    const flipId = AXIS_IDS[0]!;
    const weakId = AXIS_IDS[1]!;
    const strongId = AXIS_IDS[2]!;
    const primaryVec = new Array(dims).fill(0);
    primaryVec[0] = 2;
    const shadowVec = new Array(dims).fill(0);
    shadowVec[0] = -2;
    const primary = { ...out.primary, character: { ...out.primary.character, vector: primaryVec } };
    const weak = { axisId: weakId, user: 0.25, character: 0.25, alignment: 1, contribution: 0 };
    const strong = { axisId: strongId, user: 2, character: 2, alignment: 1, contribution: 0 };
    const flip = { axisId: flipId, user: 2, character: -2, alignment: 0, contribution: 0 };
    const shadow = {
      ...out.shadowTwin!,
      character: { ...out.shadowTwin!.character, vector: shadowVec },
      contributions: [weak, strong, flip],
    };
    const ex = explainShadow(primary, shadow);
    expect(ex.en).toContain(`shares ${axisName(strongId, 'en')} with you`);
    expect(ex.en).not.toContain(`shares ${axisName(weakId, 'en')} with you`);
    expect(ex.en).toContain(`flips the axis "${axisName(flipId, 'en')}"`);
  });
  it('explainShadow handles identical vectors without inventing a flipped axis', () => {
    const out = fullMatch(1);
    const ex = explainShadow(out.primary, { ...out.primary });
    expect(ex.en).toContain('mirrors your profile');
    expect(ex.fa).toContain('آینه');
    expect(ex.en).not.toContain('one key axis');
    expect(ex.en).not.toContain('flips the axis');
  });
  it('explainMatch gives the balanced-profile text for an all-neutral user vector', () => {
    const out = fullMatch(1);
    const neutral = {
      ...out.primary,
      contributions: out.primary.contributions.map((c) => ({ ...c, user: 0 })),
      topReasons: [],
    };
    const ex = explainMatch(neutral, 3);
    expect(ex.en).toContain('balanced profile across all axes');
    expect(ex.fa).toContain('متعادل');
  });
  it('explainMatch says so when a non-neutral user has no shared axis', () => {
    const out = fullMatch(1);
    const conflict = { axisId: 'mercy_vs_vengeance', user: 2, character: -2, alignment: 0, contribution: 0 };
    const weak = { ...out.primary, contributions: [conflict], topReasons: [{ ...conflict, alignment: 0.4 }] };
    expect(weak.topReasons.length).toBeGreaterThan(0);
    const ex = explainMatch(weak, 3);
    expect(ex.en).toContain('no single axis lines up closely');
    expect(ex.fa).toContain('هیچ محور واحدی');
  });
  it('sharedReasons keeps only verified shared poles', () => {
    const out = fullMatch(1);
    const shared = { axisId: 'mercy_vs_vengeance', user: 1, character: 1, alignment: 1, contribution: 0 };
    const conflict = { ...shared, axisId: 'craft_vs_preservation', character: -1, alignment: 0.5 };
    const match = { ...out.primary, contributions: [conflict, shared], topReasons: [conflict, shared] };
    expect(sharedReasons(match, 3)).toEqual([shared]);
  });
  it('sharedReasons finds a shared axis ranked below the top three', () => {
    const out = fullMatch(1);
    const conflict = { axisId: 'craft_vs_preservation', user: 1, character: -1, alignment: 0.5, contribution: 0 };
    const shared = { axisId: 'mercy_vs_vengeance', user: 1, character: 1, alignment: 1, contribution: 0 };
    const match = {
      ...out.primary,
      contributions: [conflict, conflict, conflict, shared],
      topReasons: [conflict, conflict, conflict],
    };
    expect(sharedReasons(match, 3)).toEqual([shared]);
    expect(explainMatch(match, 3).en).not.toContain('no single axis lines up closely');
  });
  it('explainMatch rejects borderline alignment when poles conflict', () => {
    const out = fullMatch(1);
    const conflicted = {
      ...out.primary,
      contributions: [{ axisId: 'mercy_vs_vengeance', user: 1, character: -1, alignment: 0.5, contribution: 0 }],
      topReasons: [{ axisId: 'mercy_vs_vengeance', user: 1, character: -1, alignment: 0.5, contribution: 0 }],
    };
    const ex = explainMatch(conflicted, 1);
    expect(ex.en).toContain('no single axis lines up closely');
    expect(ex.en).not.toContain('Mercy');
    expect(ex.en).not.toContain('Vengeance');
  });
  it('explainMatch rejects borderline alignment when a pole is unshared', () => {
    const out = fullMatch(1);
    const unshared = {
      ...out.primary,
      contributions: [{ axisId: 'mercy_vs_vengeance', user: 2, character: 0, alignment: 0.5, contribution: 0 }],
      topReasons: [{ axisId: 'mercy_vs_vengeance', user: 2, character: 0, alignment: 0.5, contribution: 0 }],
    };
    const ex = explainMatch(unshared, 1);
    expect(ex.en).toContain('no single axis lines up closely');
    expect(ex.en).not.toContain('Mercy');
  });
});
