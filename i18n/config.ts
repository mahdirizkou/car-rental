/**
 * =============================================================================
 * INTERNATIONALIZATION (i18n) CONFIG
 * =============================================================================
 * The site is available in English (default), French, and Arabic (RTL).
 * URLs are locale-prefixed: /en/... , /fr/... , /ar/...  — good for SEO
 * (each language is a separate indexable URL with hreflang alternates).
 *
 * To add another language later: add its code here, add a matching dictionary
 * in i18n/dictionaries/, and add the localized text to the data files.
 * =============================================================================
 */

export const locales = ['en', 'fr', 'ar'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';

/** Text direction per locale (Arabic is right-to-left). */
export const localeDirection: Record<Locale, 'ltr' | 'rtl'> = {
  en: 'ltr',
  fr: 'ltr',
  ar: 'rtl',
};

/** Native language names shown in the language switcher. */
export const localeNames: Record<Locale, string> = {
  en: 'English',
  fr: 'Français',
  ar: 'العربية',
};

/** Short labels (used in the compact switcher on mobile). */
export const localeShort: Record<Locale, string> = {
  en: 'EN',
  fr: 'FR',
  ar: 'ع',
};

/** BCP-47 tags for <html lang> and Open Graph locale. */
export const localeHtmlLang: Record<Locale, string> = {
  en: 'en',
  fr: 'fr',
  ar: 'ar',
};

export const localeOgLocale: Record<Locale, string> = {
  en: 'en_US',
  fr: 'fr_FR',
  ar: 'ar_MA',
};

/** Type guard: is this string a supported locale? */
export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
