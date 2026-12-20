import { describe, it, expect } from 'vitest';
import { ensureCardFonts, fitOneLine, layoutCard, wrapTextAt, type CardData } from '../src/canvas/card';
import type { Character } from '../src/core/types';

/** Minimal mock 2D context: width = text length * px * 0.5. */
function mockCtx() {
  return {
    font: '',
    measureText(this: { font: string }, text: string): { width: number } {
      const m = /(\d+(?:\.\d+)?)px/.exec(this.font);
      const px = m ? Number(m[1]) : 16;
      return { width: text.length * px * 0.5 };
    },
  } as unknown as CanvasRenderingContext2D;
}

describe('ensureCardFonts', () => {
  it('loads regular, semibold, and bold weights for the card family', async () => {
    const requested: string[] = [];
    const fonts = {
      load: async (spec: string) => {
        requested.push(spec);
        return [];
      },
      ready: Promise.resolve([]),
    } as unknown as FontFaceSet;
    await ensureCardFonts(fonts, '"Vazirmatn", sans-serif');
    expect(requested.sort()).toEqual(
      [
        '400 16px "Vazirmatn", sans-serif',
        '600 16px "Vazirmatn", sans-serif',
        '700 16px "Vazirmatn", sans-serif',
      ].sort(),
    );
  });
});

describe('fitOneLine (titles render on one line only in card exports)', () => {
  it('keeps short text at startPx', () => {
    const ctx = mockCtx();
    expect(fitOneLine(ctx, 'The Magnificent', 600, 22, 13, '400', 'sans-serif').px).toBe(22);
  });
  it('shrinks long text until it fits on ONE line', () => {
    const ctx = mockCtx();
    const text =
      'The Fair, Great King, High King, King of all the Dúnedain, King of Arnor, King of Gondor, King of the Southern Realm, Lord of Arnor and Gondor, The Tall, Voronda (Q)';
    const { px } = fitOneLine(ctx, text, 600, 22, 13, '400', 'sans-serif');
    // fits single line at chosen px (minPx floor)
    ctx.font = `400 ${px}px sans-serif`;
    expect(ctx.measureText(text).width <= 600 || px === 13).toBe(true);
    // and one px larger would not fit (unless at min floor)
    if (px > 13) {
      ctx.font = `400 ${px + 1}px sans-serif`;
      expect(ctx.measureText(text).width).toBeGreaterThan(600);
    }
  });
  it('never returns below minPx', () => {
    const ctx = mockCtx();
    expect(fitOneLine(ctx, 'x'.repeat(5000), 100, 22, 13, '400', 'sans-serif').px).toBe(13);
  });
});

describe('wrapTextAt', () => {
  it('wraps at the requested font, not the context font left by an earlier call', () => {
    const ctx = mockCtx();
    ctx.font = '400 10px sans-serif'; // stale, much smaller font
    const lines = wrapTextAt(ctx, 'aaaa bbbb cccc dddd', 100, 40, '700', 'sans-serif');
    expect(ctx.font).toBe('700 40px sans-serif');
    for (const line of lines) {
      ctx.font = '700 40px sans-serif';
      expect(ctx.measureText(line).width).toBeLessThanOrEqual(100);
    }
  });
});

/** Deterministic card fixture; only the fields the layout reads matter. */
function cardData(title = 'The Tall'): CardData {
  const character = {
    slug: 'test-hero',
    name: { fa: 'قهرمان آزمون', en: 'Test Hero' },
    title: { fa: '', en: title },
    houseColors: ['#1b3a5c', '#2bb673'],
    crest: 'star',
    vector: new Array(12).fill(0),
  } as unknown as Character;
  return {
    character,
    topTraits: ['Courage', 'Mercy', 'Lore'],
    similarity: 0.42,
    strings: {
      whichCharacter: 'Which Tolkien Legendarium character are you?',
      cardTopTraits: 'Your matching traits',
      cardSite: 'Arda Character Quiz',
      cardCta: 'Find your character match',
      similarityLabel: 'Similarity',
    },
    fontFamily: 'sans-serif',
  };
}

describe('layoutCard', () => {
  for (const size of ['og', 'story'] as const) {
    it(`${size}: blocks are ordered, non-negative, and the stack is clipped above traits`, () => {
      const layout = layoutCard(mockCtx(), cardData(), size, 'en');
      expect(layout.blocks.length).toBeGreaterThan(0);
      layout.blocks.forEach((b, i) => {
        expect(b.height).toBeGreaterThanOrEqual(0);
        if (i > 0) expect(b.y).toBeGreaterThan(layout.blocks[i - 1]!.y);
      });
      expect(layout.traitsY).toBeGreaterThanOrEqual(layout.bodyTop);
      // the clip rectangle may never reach into the pinned traits block
      expect(layout.stackClip.y + layout.stackClip.h).toBeLessThanOrEqual(layout.traitsY);
    });

    it(`${size}: nothing enters the reserved footer band`, () => {
      const layout = layoutCard(mockCtx(), cardData(), size, 'en');
      expect(layout.traitsY + layout.traits.height).toBeLessThanOrEqual(layout.footerTop);
      for (const line of layout.footer) expect(line.y).toBeGreaterThanOrEqual(layout.footerTop);
    });
  }

  it('story: the title block ends above the traits block', () => {
    const layout = layoutCard(mockCtx(), cardData(), 'story', 'en');
    const title = layout.blocks.find((b) => b.kind === 'title');
    expect(title).toBeDefined();
    expect(title!.y + title!.height).toBeLessThanOrEqual(layout.traitsY);
  });
});
