/**
 * HTML5 <canvas> shareable result card. Pure client-side; no server, no compute.
 * Persian (RTL) OR English, one language per card. Outputs Open Graph 1200x630
 * and Instagram-story 1080x1920 PNGs.
 */
import type { Character, CrestKey } from '../core/types';
import { toFaDigits } from '../i18n/numbers';

export type CardLang = 'fa' | 'en';
export type CardSize = 'og' | 'story';

export interface CardData {
  character: Character;
  /** Top 3 trait labels, already resolved to the character's pole by the caller. */
  topTraits: string[];
  /** Similarity 0..1. */
  similarity: number;
  /** Headline strings. */
  strings: {
    whichCharacter: string; // e.g. "Which Legendarium character are you?"
    cardTopTraits: string; // "Top traits"
    cardSite: string; // app name
    cardCta: string; // call to action
    similarityLabel: string; // "Similarity"
  };
  fontFamily?: string;
}

const SIZES: Record<CardSize, { w: number; h: number }> = {
  og: { w: 1200, h: 630 },
  story: { w: 1080, h: 1920 },
};

const DEFAULT_FONT = '"Vazirmatn", "Tahoma", "Segoe UI", system-ui, sans-serif';

/** Block height of the 84px emblem the story shield replaced; keeps the stack shift tied to the old size. */
const LEGACY_EMBLEM_BLOCK_HEIGHT = 84 * 1.12 + 8;

/** Measuring surface layout needs; a real 2D context satisfies it. */
type TextMeasurer = Pick<CanvasRenderingContext2D, 'measureText' | 'font'>;

// --- text helpers -----------------------------------------------------------

function setFont(ctx: TextMeasurer, px: number, weight = '400', family = DEFAULT_FONT): void {
  ctx.font = `${weight} ${px}px ${family}`;
}

function wrapText(ctx: TextMeasurer, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).flatMap((w) => breakWord(ctx, w, maxWidth));
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  if (lines.length === 0) return [''];
  return lines;
}

/** Wrap at an explicit font, independent of whatever font the context last used. */
export function wrapTextAt(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  px: number,
  weight: string,
  family: string,
): string[] {
  setFont(ctx, px, weight, family);
  return wrapText(ctx, text, maxWidth);
}

let graphemeSegmenter: Intl.Segmenter | null | undefined;

/** Grapheme clusters of `text` (never splits surrogate pairs, ZWJ sequences or combining marks). */
function graphemes(text: string): string[] {
  if (graphemeSegmenter === undefined) {
    graphemeSegmenter =
      typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
  }
  if (!graphemeSegmenter) return [...text]; // code-point fallback: at least keeps surrogate pairs whole
  return [...graphemeSegmenter.segment(text)].map((s) => s.segment);
}

/** Split a single word into pieces that each fit maxWidth. Never drops characters. */
function breakWord(ctx: TextMeasurer, word: string, maxWidth: number): string[] {
  if (word === '' || ctx.measureText(word).width <= maxWidth) return [word];
  const clusters = graphemes(word);
  if (clusters.length <= 1) return [word]; // a single grapheme cannot be split further
  const parts: string[] = [];
  let rest = clusters;
  while (ctx.measureText(rest.join('')).width > maxWidth && rest.length > 1) {
    // longest prefix of whole graphemes that fits
    let lo = 1;
    let hi = rest.length;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (ctx.measureText(rest.slice(0, mid).join('')).width <= maxWidth) lo = mid;
      else hi = mid - 1;
    }
    const cut = Math.max(1, lo);
    parts.push(rest.slice(0, cut).join(''));
    rest = rest.slice(cut);
  }
  if (rest.length) parts.push(rest.join(''));
  return parts.length ? parts : [word];
}

function drawTextBlock(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  align: CanvasTextAlign,
): number {
  const lines = wrapText(ctx, text, maxWidth);
  ctx.textAlign = align;
  let yy = y;
  for (const ln of lines) {
    ctx.fillText(ln, x, yy);
    yy += lineHeight;
  }
  return yy;
}

// --- heraldry shield --------------------------------------------------------

function drawShield(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  colors: [string, string],
  crest: CrestKey | undefined,
): void {
  const x = cx - w / 2;
  const y = cy - h / 2;
  ctx.save();
  // shield path
  const path = new Path2D();
  path.moveTo(x, y);
  path.lineTo(x + w, y);
  path.lineTo(x + w, y + h * 0.55);
  path.quadraticCurveTo(x + w, y + h * 0.9, x + w / 2, y + h);
  path.quadraticCurveTo(x, y + h * 0.9, x, y + h * 0.55);
  path.closePath();

  // left half color
  ctx.save();
  ctx.clip(path);
  ctx.fillStyle = colors[0];
  ctx.fillRect(x, y, w / 2, h);
  ctx.fillStyle = colors[1];
  ctx.fillRect(x + w / 2, y, w / 2, h);
  // subtle center band
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.fillRect(x + w * 0.45, y, w * 0.1, h);
  ctx.restore();

  // border: a dark under-stroke keeps the cream edge visible on light house colors
  const border = Math.max(2, w * 0.02);
  ctx.lineWidth = border + 2;
  ctx.strokeStyle = 'rgba(43,38,24,0.85)';
  ctx.stroke(path);
  ctx.lineWidth = border;
  ctx.strokeStyle = 'rgba(244,240,230,0.9)';
  ctx.stroke(path);

  // crest (drawn heraldic shape; every character in the dataset has one)
  // Dark halo for the same reason: cream on white/gold/silver is otherwise near-invisible.
  ctx.save();
  ctx.shadowColor = 'rgba(43,38,24,0.85)';
  ctx.shadowBlur = Math.max(4, Math.min(w, h) * 0.05);
  drawCrest(ctx, cx, cy + h * 0.02, Math.min(w, h) * 0.22, crest, '#fdf6e3');
  ctx.restore();
  ctx.restore();
}

function drawCrest(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  kind: CrestKey | undefined,
  color: string,
): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.5, r * 0.12);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  switch (kind) {
    case 'silmaril':
    case 'star':
      star(ctx, cx, cy, r, color);
      break;
    case 'ring':
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.45, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'sword':
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx, cy + r * 0.7);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.5, cy + r * 0.1);
      ctx.lineTo(cx + r * 0.5, cy + r * 0.1);
      ctx.stroke();
      break;
    case 'tree':
      ctx.beginPath();
      ctx.moveTo(cx, cy + r);
      ctx.lineTo(cx, cy);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy - r * 0.2, r * 0.55, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'horse':
      drawHorse(ctx, cx, cy, r);
      break;
    case 'axe':
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx, cy + r);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.3);
      ctx.quadraticCurveTo(cx + r, cy - r * 0.3, cx + r * 0.7, cy + r * 0.3);
      ctx.lineTo(cx, cy + r * 0.3);
      ctx.closePath();
      ctx.fill();
      break;
    case 'flower':
      drawFlower(ctx, cx, cy, r);
      break;
    case 'leaf':
      drawLeaf(ctx, cx, cy, r);
      break;
    case 'nightingale':
      drawBird(ctx, cx, cy, r);
      break;
    case 'bow':
      drawBow(ctx, cx, cy, r);
      break;
    case 'ship':
      drawShip(ctx, cx, cy, r);
      break;
    case 'dragon':
      drawDragon(ctx, cx, cy, r);
      break;
    case 'eye':
      drawEye(ctx, cx, cy, r);
      break;
    case 'crown':
      drawCrown(ctx, cx, cy, r);
      break;
    case 'hammer':
      drawHammer(ctx, cx, cy, r);
      break;
    case 'harp':
      drawHarp(ctx, cx, cy, r);
      break;
    case 'wolf':
      drawWolf(ctx, cx, cy, r);
      break;
    case 'spider':
      drawSpider(ctx, cx, cy, r);
      break;
    case 'moon':
      drawMoon(ctx, cx, cy, r);
      break;
    case 'sun':
      drawSun(ctx, cx, cy, r);
      break;
    case 'wave':
      drawWave(ctx, cx, cy, r);
      break;
    case 'mountain':
      drawMountain(ctx, cx, cy, r);
      break;
    case 'gem':
      drawGem(ctx, cx, cy, r);
      break;
    case 'flame':
      drawFlame(ctx, cx, cy, r);
      break;
    case 'scroll':
      drawScroll(ctx, cx, cy, r);
      break;
    case 'tower':
      drawTower(ctx, cx, cy, r);
      break;
    case 'horn':
      drawHorn(ctx, cx, cy, r);
      break;
    case 'eagle':
      drawEagle(ctx, cx, cy, r);
      break;
    case 'spear':
      drawSpear(ctx, cx, cy, r);
      break;
    case undefined:
      star(ctx, cx, cy, r, color);
      break;
    default: {
      // Compile-time exhaustiveness: adding a CREST_KEY without a case fails
      // here. Runtime unknown values (hand-edited JSON) still get a star.
      const _exhaustive: never = kind;
      void _exhaustive;
      star(ctx, cx, cy, r, color);
    }
  }
  ctx.restore();
}

// --- drawn crest shapes ---------------------------------------------------
// Every crest is drawn with canvas paths (fill/stroke in the crest colour); no unicode glyphs.

function drawFlower(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.save();
  ctx.lineWidth = Math.max(1.5, r * 0.1);
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI * 2 * i) / 6 - Math.PI / 2;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * r * 0.52, cy + Math.sin(a) * r * 0.52);
    ctx.rotate(a + Math.PI / 2);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.3, r * 0.18, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLeaf(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(cx, cy + r * 0.9);
  ctx.quadraticCurveTo(cx + r * 0.95, cy + r * 0.1, cx, cy - r * 0.9);
  ctx.quadraticCurveTo(cx - r * 0.95, cy + r * 0.1, cx, cy + r * 0.9);
  ctx.fill();
}

/** Nightingale: small songbird, body + head + beak + tail. */
function drawBird(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.save();
  ctx.translate(cx, cy + r * 0.15);
  ctx.rotate(-0.35);
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.62, r * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx + r * 0.42, cy - r * 0.42, r * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.62, cy - r * 0.52);
  ctx.lineTo(cx + r * 0.95, cy - r * 0.35);
  ctx.lineTo(cx + r * 0.6, cy - r * 0.28);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.5, cy + r * 0.1);
  ctx.lineTo(cx - r * 0.95, cy + r * 0.55);
  ctx.lineTo(cx - r * 0.55, cy + r * 0.35);
  ctx.closePath();
  ctx.fill();
}

function drawBow(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  // limb: arc opening to the right; string joins its tips; arrow nocked across
  const a = Math.PI * 0.42;
  ctx.beginPath();
  ctx.arc(cx - r * 0.25, cy, r * 0.85, -a, a);
  ctx.stroke();
  const tipY = r * 0.85 * Math.sin(a);
  const tipX = cx - r * 0.25 + r * 0.85 * Math.cos(a);
  ctx.beginPath();
  ctx.moveTo(tipX, cy - tipY);
  ctx.lineTo(tipX, cy + tipY);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.75, cy);
  ctx.lineTo(cx + r * 0.6, cy);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.6, cy);
  ctx.lineTo(cx + r * 0.9, cy - r * 0.14);
  ctx.lineTo(cx + r * 0.9, cy + r * 0.14);
  ctx.closePath();
  ctx.fill();
}

function drawShip(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.85, cy + r * 0.15);
  ctx.lineTo(cx + r * 0.85, cy + r * 0.15);
  ctx.lineTo(cx + r * 0.55, cy + r * 0.7);
  ctx.lineTo(cx - r * 0.55, cy + r * 0.7);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx, cy + r * 0.15);
  ctx.lineTo(cx, cy - r * 0.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.08, cy - r * 0.8);
  ctx.lineTo(cx + r * 0.08, cy + r * 0.05);
  ctx.lineTo(cx + r * 0.75, cy + r * 0.05);
  ctx.closePath();
  ctx.fill();
}

/** Dragon: a stylised wing, leading edge sweeping up, trailing edge scalloped. */
function drawDragon(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.85, cy + r * 0.65);
  ctx.quadraticCurveTo(cx - r * 0.5, cy - r * 0.5, cx + r * 0.15, cy - r * 0.85);
  ctx.quadraticCurveTo(cx + r * 0.55, cy - r * 0.95, cx + r * 0.9, cy - r * 0.55);
  ctx.quadraticCurveTo(cx + r * 0.55, cy - r * 0.35, cx + r * 0.35, cy - r * 0.05);
  ctx.quadraticCurveTo(cx + r * 0.1, cy + r * 0.2, cx - r * 0.2, cy + r * 0.35);
  ctx.quadraticCurveTo(cx - r * 0.55, cy + r * 0.5, cx - r * 0.85, cy + r * 0.65);
  ctx.closePath();
  ctx.fill();
}

function drawEye(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.9, cy);
  ctx.quadraticCurveTo(cx, cy - r * 0.85, cx + r * 0.9, cy);
  ctx.quadraticCurveTo(cx, cy + r * 0.85, cx - r * 0.9, cy);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.2, 0, Math.PI * 2);
  ctx.fill();
}

/** Horse head in profile, facing right: ear, forehead, muzzle, neck. */
function drawHorse(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.55, cy - r * 0.75);
  ctx.lineTo(cx - r * 0.35, cy - r * 0.95);
  ctx.lineTo(cx - r * 0.1, cy - r * 0.7);
  ctx.lineTo(cx + r * 0.15, cy - r * 0.65);
  ctx.lineTo(cx + r * 0.75, cy - r * 0.1);
  ctx.lineTo(cx + r * 0.7, cy + r * 0.25);
  ctx.lineTo(cx + r * 0.15, cy + r * 0.35);
  ctx.lineTo(cx - r * 0.05, cy + r * 0.85);
  ctx.lineTo(cx - r * 0.55, cy + r * 0.85);
  ctx.quadraticCurveTo(cx - r * 0.75, cy, cx - r * 0.55, cy - r * 0.75);
  ctx.closePath();
  ctx.fill();
}

function drawCrown(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.85, cy + r * 0.55);
  ctx.lineTo(cx - r * 0.85, cy - r * 0.15);
  ctx.lineTo(cx - r * 0.42, cy + r * 0.15);
  ctx.lineTo(cx, cy - r * 0.7);
  ctx.lineTo(cx + r * 0.42, cy + r * 0.15);
  ctx.lineTo(cx + r * 0.85, cy - r * 0.15);
  ctx.lineTo(cx + r * 0.85, cy + r * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.rect(cx - r * 0.85, cy + r * 0.55, r * 1.7, r * 0.22);
  ctx.fill();
  for (const [x, y] of [
    [-0.85, -0.28],
    [0, -0.85],
    [0.85, -0.28],
  ] as const) {
    ctx.beginPath();
    ctx.arc(cx + x * r, cy + y * r, r * 0.12, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHammer(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-Math.PI / 5);
  ctx.beginPath();
  ctx.rect(-r * 0.09, -r * 0.25, r * 0.18, r * 1.2);
  ctx.fill();
  ctx.beginPath();
  ctx.rect(-r * 0.55, -r * 0.85, r * 1.1, r * 0.55);
  ctx.fill();
  ctx.restore();
}

function drawHarp(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  // pillar, curved neck, diagonal soundboard, three strings
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.55, cy - r * 0.7);
  ctx.lineTo(cx - r * 0.55, cy + r * 0.8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.55, cy - r * 0.7);
  ctx.quadraticCurveTo(cx + r * 0.2, cy - r * 0.95, cx + r * 0.7, cy - r * 0.35);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.7, cy - r * 0.35);
  ctx.lineTo(cx - r * 0.1, cy + r * 0.8);
  ctx.stroke();
  ctx.save();
  ctx.lineWidth = Math.max(1, r * 0.06);
  for (const x of [-0.25, 0.05, 0.35]) {
    ctx.beginPath();
    ctx.moveTo(cx + x * r, cy - r * 0.55);
    ctx.lineTo(cx + x * r, cy + r * 0.55);
    ctx.stroke();
  }
  ctx.restore();
}

/** Wolf (also reads as Huan the hound): pointed ears, forward-facing head. */
function drawWolf(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + s * r * 0.55, cy - r * 0.35);
    ctx.lineTo(cx + s * r * 0.6, cy - r * 0.95);
    ctx.lineTo(cx + s * r * 0.15, cy - r * 0.6);
    ctx.closePath();
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.6, cy - r * 0.4);
  ctx.lineTo(cx - r * 0.5, cy + r * 0.35);
  ctx.lineTo(cx - r * 0.22, cy + r * 0.85);
  ctx.lineTo(cx + r * 0.22, cy + r * 0.85);
  ctx.lineTo(cx + r * 0.5, cy + r * 0.35);
  ctx.lineTo(cx + r * 0.6, cy - r * 0.4);
  ctx.quadraticCurveTo(cx, cy - r * 0.75, cx - r * 0.6, cy - r * 0.4);
  ctx.closePath();
  ctx.fill();
}

function drawSpider(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.save();
  ctx.lineWidth = Math.max(1.5, r * 0.09);
  for (const s of [-1, 1]) {
    for (const [dx, dy] of [
      [0.55, -0.55],
      [0.85, -0.1],
      [0.85, 0.35],
      [0.55, 0.75],
    ] as const) {
      ctx.beginPath();
      ctx.moveTo(cx + s * r * 0.25, cy);
      ctx.lineTo(cx + s * r * dx, cy + r * dy);
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.3, r * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.35, r * 0.28, 0, Math.PI * 2);
  ctx.fill();
}

/** Crescent moon: outer arc of one circle, inner bite of an offset circle. */
function drawMoon(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.9, Math.PI * 0.313, Math.PI * 1.687, false);
  ctx.arc(cx + r * 0.5, cy, r * 0.75, -Math.PI / 2, Math.PI / 2, true);
  ctx.closePath();
  ctx.fill();
}

function drawSun(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * 2 * i) / 8;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r * 0.58, cy + Math.sin(a) * r * 0.58);
    ctx.lineTo(cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92);
    ctx.stroke();
  }
}

function drawWave(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  for (const dy of [-0.5, 0, 0.5]) {
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.85, cy + dy * r);
    ctx.quadraticCurveTo(cx - r * 0.4, cy + (dy - 0.35) * r, cx, cy + dy * r);
    ctx.quadraticCurveTo(cx + r * 0.4, cy + (dy + 0.35) * r, cx + r * 0.85, cy + dy * r);
    ctx.stroke();
  }
}

/** Two-peaked mountain silhouette. */
function drawMountain(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.9, cy + r * 0.7);
  ctx.lineTo(cx - r * 0.15, cy - r * 0.75);
  ctx.lineTo(cx + r * 0.35, cy + r * 0.15);
  ctx.lineTo(cx + r * 0.6, cy - r * 0.25);
  ctx.lineTo(cx + r * 0.95, cy + r * 0.7);
  ctx.closePath();
  ctx.fill();
}

/** Cut gem: stroked outline with facet lines. */
function drawGem(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.75, cy - r * 0.35);
  ctx.lineTo(cx + r * 0.75, cy - r * 0.35);
  ctx.lineTo(cx + r * 0.45, cy + r * 0.75);
  ctx.lineTo(cx - r * 0.45, cy + r * 0.75);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.75, cy - r * 0.35);
  ctx.lineTo(cx - r * 0.2, cy + r * 0.75);
  ctx.moveTo(cx + r * 0.75, cy - r * 0.35);
  ctx.lineTo(cx + r * 0.2, cy + r * 0.75);
  ctx.moveTo(cx, cy - r * 0.35);
  ctx.lineTo(cx, cy + r * 0.75);
  ctx.stroke();
}

function drawFlame(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(cx, cy - r * 0.95);
  ctx.bezierCurveTo(cx + r * 0.35, cy - r * 0.5, cx + r * 0.75, cy - r * 0.1, cx + r * 0.6, cy + r * 0.35);
  ctx.bezierCurveTo(cx + r * 0.5, cy + r * 0.75, cx + r * 0.2, cy + r * 0.9, cx, cy + r * 0.9);
  ctx.bezierCurveTo(cx - r * 0.2, cy + r * 0.9, cx - r * 0.5, cy + r * 0.75, cx - r * 0.6, cy + r * 0.35);
  ctx.bezierCurveTo(cx - r * 0.75, cy - r * 0.1, cx - r * 0.35, cy - r * 0.5, cx, cy - r * 0.95);
  ctx.closePath();
  ctx.fill();
}

function drawScroll(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.beginPath();
  ctx.rect(cx - r * 0.55, cy - r * 0.4, r * 1.1, r * 0.8);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx - r * 0.55, cy, r * 0.4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + r * 0.55, cy, r * 0.4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.3, cy - r * 0.12);
  ctx.lineTo(cx + r * 0.3, cy - r * 0.12);
  ctx.moveTo(cx - r * 0.3, cy + r * 0.14);
  ctx.lineTo(cx + r * 0.3, cy + r * 0.14);
  ctx.stroke();
}

function drawTower(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.5, cy + r * 0.85);
  ctx.lineTo(cx - r * 0.5, cy - r * 0.45);
  ctx.lineTo(cx - r * 0.5, cy - r * 0.75);
  ctx.lineTo(cx - r * 0.25, cy - r * 0.75);
  ctx.lineTo(cx - r * 0.25, cy - r * 0.45);
  ctx.lineTo(cx, cy - r * 0.45);
  ctx.lineTo(cx, cy - r * 0.75);
  ctx.lineTo(cx + r * 0.25, cy - r * 0.75);
  ctx.lineTo(cx + r * 0.25, cy - r * 0.45);
  ctx.lineTo(cx + r * 0.5, cy - r * 0.45);
  ctx.lineTo(cx + r * 0.5, cy + r * 0.85);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.16, cy + r * 0.85);
  ctx.lineTo(cx - r * 0.16, cy + r * 0.45);
  ctx.quadraticCurveTo(cx, cy + r * 0.2, cx + r * 0.16, cy + r * 0.45);
  ctx.lineTo(cx + r * 0.16, cy + r * 0.85);
  ctx.stroke();
}

function drawHorn(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  // curved hunting horn: arc body with a flared bell at the upper end
  ctx.beginPath();
  ctx.arc(cx + r * 0.15, cy + r * 0.1, r * 0.62, Math.PI * 0.85, Math.PI * 1.75);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.45, cy - r * 0.2);
  ctx.lineTo(cx + r * 0.9, cy - r * 0.6);
  ctx.lineTo(cx + r * 0.95, cy - r * 0.15);
  ctx.closePath();
  ctx.fill();
}

/** Eagle in flight: two swept wings and a body. */
function drawEagle(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.95, cy + r * 0.25);
  ctx.quadraticCurveTo(cx - r * 0.45, cy - r * 0.55, cx, cy - r * 0.05);
  ctx.quadraticCurveTo(cx + r * 0.45, cy - r * 0.55, cx + r * 0.95, cy + r * 0.25);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.05, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + r * 0.18, cy - r * 0.12, r * 0.13, 0, Math.PI * 2);
  ctx.fill();
}

function drawSpear(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.6, cy + r * 0.85);
  ctx.lineTo(cx + r * 0.45, cy - r * 0.55);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.45, cy - r * 0.55);
  ctx.lineTo(cx + r * 0.85, cy - r * 0.75);
  ctx.lineTo(cx + r * 0.65, cy - r * 0.25);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.35, cy + r * 0.55);
  ctx.lineTo(cx - r * 0.05, cy + r * 0.8);
  ctx.stroke();
}

function star(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    const a2 = a + Math.PI / 5;
    const x1 = cx + Math.cos(a) * r;
    const y1 = cy + Math.sin(a) * r;
    const x2 = cx + Math.cos(a2) * r * 0.45;
    const y2 = cy + Math.sin(a2) * r * 0.45;
    if (i === 0) ctx.moveTo(x1, y1);
    else ctx.lineTo(x1, y1);
    ctx.lineTo(x2, y2);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// --- main render ------------------------------------------------------------

// --- layout ---------------------------------------------------------------

/** A stack block: painted top-to-bottom above the pinned traits block. */
export interface ShieldBlock {
  kind: 'shield';
  y: number;
  height: number;
  /** Shield width; the drawn height is `size * 1.1`. */
  size: number;
}

export interface NameBlock {
  kind: 'name';
  y: number;
  height: number;
  text: string;
  px: number;
  lineHeight: number;
}

export interface TitleBlock {
  kind: 'title';
  y: number;
  height: number;
  text: string;
  px: number;
  lineHeight: number;
}

export type StackBlock = ShieldBlock | NameBlock | TitleBlock;

/** Pinned below the stack, above the footer. */
export interface TraitsBlock {
  kind: 'traits';
  y: number;
  height: number;
  head: string;
  headFontPx: number;
  /** Offset from `y` to the first label line. */
  headOffset: number;
  labels: string[];
  px: number;
  lineHeight: number;
}

export interface FooterLine {
  kind: 'similarity' | 'site' | 'arda';
  text: string;
  y: number;
  px: number;
  color: string;
  weight: string;
}

/** Everything `paintCard` needs, computed without painting. */
export interface CardLayout {
  size: CardSize;
  width: number;
  height: number;
  pad: number;
  padX: number;
  contentW: number;
  centerX: number;
  /** Top of the content area under the frame. */
  bodyTop: number;
  /** Start of the reserved footer band; content never paints below it. */
  footerTop: number;
  kicker: { text: string; y: number; px: number };
  /** Stack blocks in paint order, already positioned. */
  blocks: StackBlock[];
  /** Top of the pinned traits block (it is outside the stack). */
  traitsY: number;
  traits: TraitsBlock;
  /** Stack clip so the stack can never spill into traits or the footer. */
  stackClip: { x: number; y: number; w: number; h: number };
  footer: FooterLine[];
}

/**
 * Pure layout: measures text and places every block, but never paints.
 * `measure` only needs `measureText` and `font`, so a plain mock works in tests.
 */
export function layoutCard(measure: TextMeasurer, data: CardData, size: CardSize, lang: CardLang): CardLayout {
  const { w, h } = SIZES[size];
  const story = size === 'story';
  const family = data.fontFamily ?? DEFAULT_FONT;
  const c = data.character;

  // margins: generous; Instagram story needs >=150px top clearance
  const pad = story ? 96 : 56;
  const topPad = story ? Math.max(150, pad) : pad; // at least 150px away from top on story
  const padX = story ? 88 : 64;
  const contentW = w - padX * 2;
  const centerX = w / 2;

  // reserved footer band
  const footerH = story ? 240 : 104;
  const bodyTop = topPad + (story ? 24 : 8);
  const footerTop = h - pad - footerH;
  const kickerH = story ? 64 : 44;

  // kicker: always one line, font shrinks to fit (never overflows the card edge)
  const kickerFit = fitOneLineAt(
    measure,
    data.strings.whichCharacter,
    contentW,
    story ? 34 : 24,
    story ? 18 : 12,
    '600',
    family,
  );

  const gap = story ? 28 : 16;

  // shield (centered full-width) block
  const shieldSize = story ? 220 : 92;
  const shieldBlockHeight = shieldSize * 1.12 + 8;
  // Height the story shield gains over the previous 84px emblem. The stack is
  // shifted up by exactly this much, so the shield fills the empty space above
  // instead of pushing the name and title down.
  const storyShieldGrowth = story ? shieldBlockHeight - LEGACY_EMBLEM_BLOCK_HEIGHT : 0;

  // name
  const name = pick(lang, c.name.fa, c.name.en);
  const nameFit = fitWrapped(
    measure,
    name,
    contentW,
    story ? 180 : 120,
    story ? 80 : 58,
    story ? 44 : 32,
    '700',
    family,
    1.14,
  );
  const nameLH = Math.round(nameFit.px * 1.14);
  const nameHeight = nameFit.lines * nameLH + 2;

  // top traits metrics (pinned to bottom of body region; reserved BEFORE sizing the title so nothing overlaps)
  const traitPx = story ? 30 : 18;
  const traitLH = Math.round(traitPx * 1.32);
  const traitHead = data.strings.cardTopTraits;
  const traitLabels = data.topTraits.slice(0, 3);
  // count wrapped lines so a long "name · pole" label never spills past the reserved traits area
  setFont(measure, traitPx, '400', family);
  const traitLineCount = traitLabels.reduce(
    (acc, lbl) => acc + wrapText(measure, `\u2022  ${lbl}`, contentW).length,
    0,
  );
  // reserve exactly what paint consumes: head offset (story 44 / og 34) + wrapped lines
  const traitHeadPx = story ? 44 : 34;
  const traitHeight = traitLabels.length === 0 ? 0 : traitHeadPx + traitLineCount * traitLH;
  const kickerTop = bodyTop + kickerH;
  // The story card has spare height; lift the traits block a little so it does
  // not sit right on top of the footer. The similarity line below is untouched.
  const traitsLift = story ? 60 : 0;
  const traitsY = Math.max(kickerTop, footerTop - traitHeight - traitsLift);
  const stackAvailBottom = traitsY - gap;

  const title = pick(lang, c.title.fa, c.title.en);
  // Title always occupies exactly ONE line; font shrinks to fit width. Never truncated. Nothing rendered when title is empty.
  const titleFit = title
    ? fitOneLineAt(measure, title, contentW, story ? 34 : 22, story ? 20 : 13, '400', family)
    : null;
  const titleLH = titleFit ? Math.round(titleFit.px * 1.3) : 0;

  // ---- stack [shield, name, title] centered above the pinned traits block; >=gap; never overlap ----
  const stackHeights = titleFit ? [shieldBlockHeight, nameHeight, titleLH] : [shieldBlockHeight, nameHeight];
  const availTop = kickerTop;
  const stackSpace = Math.max(0, stackAvailBottom - availTop);
  const stackTotal = stackHeights.reduce((acc, height) => acc + height + gap, 0) - gap;
  // shrink inter-block gap if the stack would not fit (text itself is never truncated)
  const stackGap = stackTotal > stackSpace ? Math.max(4, gap - (stackTotal - stackSpace)) : gap;
  const stackTotalFit = stackHeights.reduce((acc, height) => acc + height + stackGap, 0) - stackGap;
  let y = availTop + Math.max(0, Math.round((stackSpace - stackTotalFit) / 2));
  // Story: grow the shield upward only. The stack is centred, so the bigger
  // shield and the lifted traits would move it; shift it back by half the net
  // change so the shield's bottom edge (and the name and title under it) stay
  // exactly where they were and the shield fills the space above.
  if (story) y = Math.max(availTop, y - Math.round((storyShieldGrowth - traitsLift) / 2));

  // Position blocks exactly as the old sequential painter advanced: a block's
  // paint extent can differ from the height it reserves in the stack.
  const blocks: StackBlock[] = [{ kind: 'shield', y, height: shieldBlockHeight, size: shieldSize }];
  y += shieldSize * 1.12 + stackGap;
  blocks.push({ kind: 'name', y, height: nameHeight, text: name, px: nameFit.px, lineHeight: nameLH });
  y += 1 + nameFit.lines * nameLH + stackGap;
  if (titleFit) blocks.push({ kind: 'title', y, height: titleLH, text: title, px: titleFit.px, lineHeight: titleLH });

  const traits: TraitsBlock = {
    kind: 'traits',
    y: traitsY,
    height: traitHeight,
    head: traitHead,
    headFontPx: story ? 32 : 24,
    headOffset: traitHeadPx,
    labels: traitLabels,
    px: traitPx,
    lineHeight: traitLH,
  };

  // ---- reserved footer band: every line fitted to one line, never overflowing ----
  const simPct = Math.round(clamp01(data.similarity) * 100);
  const pctStr = lang === 'fa' ? toFaDigits(String(simPct)) : String(simPct);
  const simText = `${data.strings.similarityLabel}: \u2066${pctStr}%\u2069`;
  const simFit = fitOneLineAt(measure, simText, contentW, story ? 34 : 24, story ? 18 : 12, '700', family);
  const siteText = `${data.strings.cardSite} \u2022 ${data.strings.cardCta}`;
  const siteFit = fitOneLineAt(measure, siteText, contentW, story ? 26 : 18, story ? 16 : 11, '400', family);
  const ardaFit = fitOneLineAt(measure, 'Arda.ir', contentW, story ? 26 : 18, story ? 16 : 11, '400', family);

  return {
    size,
    width: w,
    height: h,
    pad,
    padX,
    contentW,
    centerX,
    bodyTop,
    footerTop,
    kicker: { text: data.strings.whichCharacter, y: bodyTop, px: kickerFit.px },
    blocks,
    traitsY,
    traits,
    stackClip: {
      x: padX - 4,
      y: availTop - 4,
      w: contentW + 8,
      h: Math.max(0, stackAvailBottom - availTop + 4),
    },
    footer: [
      {
        kind: 'similarity',
        text: simText,
        y: h - pad - (story ? 148 : 88),
        px: simFit.px,
        color: '#4f5a38',
        weight: '700',
      },
      {
        kind: 'site',
        text: siteText,
        y: h - pad - (story ? 104 : 52),
        px: siteFit.px,
        color: '#5a523c',
        weight: '400',
      },
      {
        kind: 'arda',
        text: 'Arda.ir',
        y: h - pad - (story ? 72 : 30),
        px: ardaFit.px,
        color: '#5a523c',
        weight: '400',
      },
    ],
  };
}

// --- paint ----------------------------------------------------------------

/** Paint a card from its computed layout. */
export function drawCard(canvas: HTMLCanvasElement, data: CardData, lang: CardLang, size: CardSize = 'og'): void {
  const { w, h } = SIZES[size];
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');

  ctx.direction = lang === 'fa' ? 'rtl' : 'ltr';
  ctx.textBaseline = 'top';
  ctx.textAlign = 'center';

  const layout = layoutCard(ctx, data, size, lang);
  paintCard(ctx, layout, data);
}

function paintCard(ctx: CanvasRenderingContext2D, layout: CardLayout, data: CardData): void {
  const { width: w, height: h, centerX, contentW } = layout;
  const story = layout.size === 'story';
  const family = data.fontFamily ?? DEFAULT_FONT;
  const c = data.character;

  // background + frame
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#f8f4ea');
  grad.addColorStop(1, '#efe8d7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#4f5a38';
  ctx.lineWidth = story ? 12 : 8;
  ctx.strokeRect(24, 24, w - 48, h - 48);
  const barGrad = ctx.createLinearGradient(24, 0, w - 24, 0);
  barGrad.addColorStop(0, c.houseColors[0]);
  barGrad.addColorStop(1, c.houseColors[1]);
  ctx.fillStyle = barGrad;
  ctx.fillRect(24, 24, w - 48, story ? 10 : 8);

  renderOneLine(
    ctx,
    layout.kicker.text,
    centerX,
    layout.kicker.y,
    layout.kicker.px,
    '#8f2c26',
    '600',
    family,
    'center',
    contentW,
  );

  ctx.save();
  ctx.beginPath();
  // stack region only (clip so it cannot spill under the pinned traits block or footer)
  ctx.rect(layout.stackClip.x, layout.stackClip.y, layout.stackClip.w, layout.stackClip.h);
  ctx.clip();
  ctx.textBaseline = 'top';
  for (const block of layout.blocks) paintBlock(ctx, block, centerX, contentW, family, c);
  ctx.restore();

  // pinned traits block (drawn after, in its own reserved area; nothing else is here)
  ctx.textBaseline = 'top';
  paintTraits(ctx, layout.traits, centerX, contentW, family);

  for (const line of layout.footer) {
    renderOneLine(ctx, line.text, centerX, line.y, line.px, line.color, line.weight, family, 'center', contentW);
  }
}

function paintBlock(
  ctx: CanvasRenderingContext2D,
  block: StackBlock,
  x: number,
  contentW: number,
  family: string,
  character: Character,
): void {
  switch (block.kind) {
    case 'shield':
      drawShield(
        ctx,
        x,
        block.y + block.size * 0.56,
        block.size,
        block.size * 1.1,
        character.houseColors,
        character.crest,
      );
      break;
    case 'name':
      renderLines(
        ctx,
        block.text,
        x,
        block.y + 1,
        contentW,
        block.px,
        block.lineHeight,
        '#2b2618',
        '700',
        family,
        'center',
      );
      break;
    case 'title':
      renderOneLine(ctx, block.text, x, block.y, block.px, '#5a523c', '400', family, 'center', contentW);
      break;
  }
}

function paintTraits(
  ctx: CanvasRenderingContext2D,
  traits: TraitsBlock,
  x: number,
  contentW: number,
  family: string,
): void {
  if (traits.labels.length === 0) return;
  ctx.fillStyle = '#8f2c26';
  setFont(ctx, traits.headFontPx, '600', family);
  ctx.textAlign = 'center';
  ctx.fillText(traits.head, x, traits.y);
  let yy = traits.y + traits.headOffset;
  ctx.fillStyle = '#2b2618';
  setFont(ctx, traits.px, '400', family);
  for (const label of traits.labels) {
    yy = drawTextBlock(ctx, `\u2022  ${label}`, x, yy, contentW, traits.lineHeight, 'center');
  }
}

/** Render every generated line. */
function renderLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  px: number,
  lineHeight: number,
  color: string,
  weight: string,
  family: string,
  align: CanvasTextAlign,
): number {
  // Measure with the font used for rendering, not a stale context font.
  ctx.fillStyle = color;
  const lines = wrapTextAt(ctx, text, maxWidth, px, weight, family);
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  let yy = y;
  for (const ln of lines) {
    ctx.fillText(ln, x, yy);
    yy += lineHeight;
  }
  return yy;
}

/** Render exactly one line; never wrapped. Never drops characters; condenses to `maxWidth` if given. */
function renderOneLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  px: number,
  color: string,
  weight: string,
  family: string,
  align: CanvasTextAlign,
  maxWidth?: number,
): void {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${px}px ${family}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  if (maxWidth !== undefined && maxWidth > 0) ctx.fillText(text, x, y, maxWidth);
  else ctx.fillText(text, x, y);
}

/** Shrink font until `text` fits maxWidth on a single line. Never truncates.
 * `fits` reports whether it fits even at `minPx` (caller may still condense). */
export function fitOneLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startPx: number,
  minPx: number,
  weight: string,
  family: string,
): { px: number; fits: boolean } {
  return fitOneLineAt(ctx, text, maxWidth, startPx, minPx, weight, family);
}

function fitOneLineAt(
  ctx: TextMeasurer,
  text: string,
  maxWidth: number,
  startPx: number,
  minPx: number,
  weight: string,
  family: string,
): { px: number; fits: boolean } {
  let px = startPx;
  while (px > minPx) {
    setFont(ctx, px, weight, family);
    if (ctx.measureText(text).width <= maxWidth) return { px, fits: true };
    px -= 1;
  }
  setFont(ctx, minPx, weight, family);
  return { px: minPx, fits: ctx.measureText(text).width <= maxWidth };
}

/**
 * Shrink font until wrapped lines fit maxHeight. `minPx` is preferred; as a
 * last resort, shrink to 1px rather than silently dropping or clipping text.
 * Physically impossible content at 1px still cannot fit a fixed canvas.
 */
function fitWrapped(
  ctx: TextMeasurer,
  text: string,
  maxWidth: number,
  maxHeight: number,
  startPx: number,
  minPx: number,
  weight: string,
  family: string,
  lineHeightFactor: number,
): { px: number; lines: number } {
  const check = (px: number): { px: number; lines: number; fit: boolean } => {
    setFont(ctx, px, weight, family);
    const ls = wrapText(ctx, text, maxWidth);
    const lh = Math.round(px * lineHeightFactor);
    const linesFit = ls.every((ln) => ctx.measureText(ln).width <= maxWidth);
    return { px, lines: ls.length, fit: ls.length * lh <= maxHeight && linesFit };
  };

  for (let px = startPx; px >= minPx; px -= 1) {
    const result = check(px);
    if (result.fit) return result;
  }
  for (let px = minPx - 1; px >= 1; px -= 1) {
    const result = check(px);
    if (result.fit) return result;
  }
  return check(1);
}

function clamp01(x: number): number {
  if (Number.isNaN(x)) return 0;
  return x < 0 ? 0 : x > 1 ? 1 : x;
}
function pick(lang: CardLang, fa: string, en: string): string {
  return lang === 'fa' ? fa : en;
}

/** Load every font weight used by the card; rendering can proceed if loading fails. */
const fontLoads = new Map<string, Promise<void>>();
export async function ensureCardFonts(fonts?: FontFaceSet, family: string = DEFAULT_FONT): Promise<void> {
  if (!fonts) return;
  const cached = fontLoads.get(family);
  if (cached) return cached;
  const load = (async () => {
    const specs = [`400 16px ${family}`, `600 16px ${family}`, `700 16px ${family}`];
    await Promise.allSettled(specs.map(async (spec) => fonts.load(spec)));
    try {
      await fonts.ready;
    } catch {
      /* Rendering can fall back to available fonts. */
    }
  })();
  fontLoads.set(family, load);
  return load;
}

/** Render to an offscreen canvas and return a PNG Blob. */
export async function renderCardPng(
  data: CardData,
  lang: CardLang,
  size: CardSize = 'og',
  fonts?: FontFaceSet,
): Promise<Blob> {
  await ensureCardFonts(fonts, data.fontFamily ?? DEFAULT_FONT);
  const canvas = document.createElement('canvas');
  drawCard(canvas, data, lang, size);
  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('toBlob failed'))), 'image/png');
  });
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
