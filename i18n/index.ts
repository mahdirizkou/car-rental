import type { Locale } from '@/i18n/config';
import { defaultLocale } from '@/i18n/config';

/**
 * Build an internal href with the locale prefix.
 * localizedPath('fr', '/cars') → '/fr/cars'; localizedPath('en', '') → '/en'
 */
export function localizedPath(locale: Locale, path: string): string {
  const clean = path === '/' ? '' : path;
  return `/${locale}${clean}`;
}

/**
 * Build an internal href for the DEMO agency site, which lives under a literal
 * `/demo` segment so the SaaS landing page can own `/{locale}`.
 * demoPath('fr', '/cars') → '/fr/demo/cars'; demoPath('en', '') → '/en/demo'
 */
export function demoPath(locale: Locale, path: string): string {
  const clean = path === '/' ? '' : path;
  return `/${locale}/demo${clean}`;
}

/**
 * A piece of text available in every supported language.
 * Example: { en: 'Economy', fr: 'Économique', ar: 'اقتصادية' }
 */
export type LocalizedText = Record<Locale, string>;

/** A list of strings available in every supported language. */
export type LocalizedList = Record<Locale, string[]>;

/** Pick the string for a locale, falling back to English if missing. */
export function pick(text: LocalizedText, locale: Locale): string {
  return text[locale] ?? text[defaultLocale];
}

/** Pick the string list for a locale, falling back to English if missing. */
export function pickList(list: LocalizedList, locale: Locale): string[] {
  return list[locale] ?? list[defaultLocale];
}

/**
 * Replace {placeholders} in a translation string with values.
 * format('Rent {name} in {city}', { name: 'Clio', city: 'Casablanca' })
 *   → 'Rent Clio in Casablanca'
 */
export function format(
  template: string,
  vars: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (_, key) =>
    key in vars ? String(vars[key]) : `{${key}}`,
  );
}
