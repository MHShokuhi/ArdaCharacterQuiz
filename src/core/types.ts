/** Core data types for the ArdaCharacterQuiz engine. */

/** Number of integer steps on each pole. Character scores live in [-MAX_SCORE, MAX_SCORE]. */
export const MAX_SCORE = 2;

/** A single psychological / thematic axis. Positive pole vs. negative pole. */
export interface Axis {
  /** Stable machine id, snake_case. */
  id: string;
  /** Human name in English, e.g. "Ambition vs. Contentment". */
  nameEn: string;
  /** Human name in Farsi. */
  nameFa: string;
  /** Positive pole label (English). */
  positiveEn: string;
  /** Positive pole label (Farsi). */
  positiveFa: string;
  /** Negative pole label (English). */
  negativeEn: string;
  /** Negative pole label (Farsi). */
  negativeFa: string;
  /** One-line definition. */
  descriptionEn: string;
  /** One-line definition (Farsi). */
  descriptionFa: string;
}

/** Kind of being. */
export type CharacterKind =
  | 'elf'
  | 'mortal'
  | 'hobbit'
  | 'dwarf'
  | 'maia'
  | 'vala'
  | 'orc'
  | 'ent'
  | 'half-elf'
  | 'dragon'
  | 'wraith'
  | 'beast'
  | 'other';

/** Crest symbols drawCrest can draw. Shared by the dataset validator. */
export const CREST_KEYS = [
  'axe',
  'bow',
  'crown',
  'dragon',
  'eagle',
  'eye',
  'flame',
  'flower',
  'gem',
  'hammer',
  'harp',
  'horn',
  'horse',
  'leaf',
  'moon',
  'mountain',
  'nightingale',
  'ring',
  'scroll',
  'ship',
  'silmaril',
  'spear',
  'spider',
  'star',
  'sun',
  'sword',
  'tower',
  'tree',
  'wave',
  'wolf',
] as const;

export type CrestKey = (typeof CREST_KEYS)[number];

/** Era the character primarily belongs to. */
export type Era = 'years-of-trees' | 'first-age' | 'second-age' | 'third-age' | 'mythic';

/** A matchable personality in the Legendarium. */
export interface Character {
  /** Stable slug, used in share links. */
  slug: string;
  name: { en: string; fa: string };
  /** Titles from the character's Tolkien Gateway page (empty string if Tolkien Gateway lists none). */
  title: { en: string; fa: string };
  kind: CharacterKind;
  /** Simplified heraldic colors for the generated shield card. Tolkien heraldry varies by source. */
  houseColors: [string, string];
  /** Optional crest symbol key drawn on the canvas shield. */
  crest?: CrestKey;
  era: Era;
  /** Whether the character appears in the First Age, regardless of primary era. */
  appearedInFirstAge: boolean;
  /** Whether this character can be returned as a match. */
  matchable: boolean;
  /** Editorial recognition 0..1 (not canon truth); used within the close-match margin and for the iconic companion. */
  fame?: number;
  /** Curated shadow/flawed twin slug, if any. */
  shadowTwin?: string;
  /** Whether this character is itself a flawed counterpart (used for shadow matching). */
  flawedTwin?: boolean;
  /** Personality vector in [-2, 2] across `AXES`, in axis order. */
  vector: number[];
  /** Arda.ir entry for this character (encyclopedia index when none exists). */
  ardaUrl: string;
}

/** A quiz question. No branching: every question contributes to one axis. */
export interface Question {
  id: string;
  /** Statement the user agrees/disagrees with. */
  text: { en: string; fa: string };
  /** Axis this question measures. */
  axis: string;
  /** +1: agreeing raises the positive pole; -1: agreeing raises the negative pole. */
  direction: 1 | -1;
  /** Relative weight, default 1. */
  weight?: number;
}

/** Answer value in [-2, 2]. */
export type AnswerValue = -2 | -1 | 0 | 1 | 2;

export interface Answer {
  questionId: string;
  value: AnswerValue;
}

/** Per-axis breakdown for the UI. */
export interface AxisContribution {
  axisId: string;
  /** User value in [-2,2]. */
  user: number;
  /** Character value in [-2,2]. */
  character: number;
  /** 0..1 alignment (1 = identical). */
  alignment: number;
  /** Centered product used as an explanation tie-break; not marginal score contribution. */
  contribution: number;
}

/** Result for one candidate character. */
export interface MatchResult {
  character: Character;
  /**
   * Final ranking score; higher is better. Primary results use the
   * normalised similarity in [0, 1]. Shadow results use the
   * combined shadow heuristic (similarity to user + primary, inversion, flaw bonus).
   */
  score: number;
  /** 0..1 normalized similarity for display. */
  similarity: number;
  /** Per-axis breakdown. */
  contributions: AxisContribution[];
  /** Top axes explaining the match. */
  topReasons: AxisContribution[];
}

/** Which metric to use. */
export type Metric = 'centered-cosine' | 'cosine' | 'euclidean' | 'pearson' | 'hybrid';

/** Full output of a matching run. */
export interface MatchOutput {
  /** Raw user vector in [-2,2]. */
  userVector: number[];
  /** Which axes had at least one answer. */
  answeredAxes: string[];
  /** Chosen primary first, then the remaining matchable characters by score. */
  ranked: MatchResult[];
  /** Best overall. */
  primary: MatchResult;
  /** Shadow / flawed twin. */
  shadowTwin: MatchResult | null;
  /** Metric used. */
  metric: Metric;
  /** Number of questions answered. */
  answeredCount: number;
}
