import { en } from './locales/en';
import { ta } from './locales/ta';
import { ml } from './locales/ml';
import {
  locales,
  defaultLocale,
  localeNames,
  type Locale,
  type Dictionary,
} from './locales/types';

export { locales, defaultLocale, localeNames };
export type { Locale, Dictionary };

export const dictionaries: Record<Locale, Dictionary> = { en, ta, ml };

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries[defaultLocale];
}

export function formatTemplate(template: string, values: Record<string, string | number>): string {
  return Object.entries(values).reduce(
    (result, [key, value]) => result.replaceAll(`{${key}}`, String(value)),
    template,
  );
}
