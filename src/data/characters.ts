import type { Character } from '../core/types';
import raw from './characters.json';

export const CHARACTERS: Character[] = raw as unknown as Character[];
export const MATCHABLE_CHARACTERS: Character[] = CHARACTERS.filter((c) => c.matchable);
