import type { Locale } from '@/i18n/config';
import { en, type Dictionary } from '@/i18n/dictionaries/en';
import { fr } from '@/i18n/dictionaries/fr';
import { ar } from '@/i18n/dictionaries/ar';

const dictionaries: Record<Locale, Dictionary> = { en, fr, ar };

/**
 * Return the full UI dictionary for a locale. Dictionaries are small static
 * objects, so this is synchronous and works in both Server and Client
 * Components (pass the result down as a prop to client components).
 */
export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? en;
}

export type { Dictionary };
