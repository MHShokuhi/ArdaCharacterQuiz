import { en, type Strings } from './en';
import { fa } from './fa';

export type Lang = 'fa' | 'en';

export const STRINGS: Record<Lang, Strings> = { fa, en };

export function t(lang: Lang): Strings {
  return STRINGS[lang];
}

export function interpolate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`));
}

export { en, fa };
