import type { Metadata } from 'next'
import { defaultLocale, locales, type Locale } from '@/lib/i18n'

/** og:locale value for a site locale. */
export function ogLocale(locale: Locale): string {
  return locale === 'es' ? 'es_ES' : 'en_US'
}

/** og:locale:alternate value — the other locale of the site. */
export function ogAlternateLocale(locale: Locale): string {
  return locale === 'es' ? 'en_US' : 'es_ES'
}

/**
 * Canonical + hreflang alternates for a public localized page.
 *
 * `path` is the pathname without the locale prefix (e.g. `''`, `/shop`,
 * `/shop/minecraft`). The canonical stays self-referential: `./` is resolved
 * by Next.js against the current request pathname at render time. Languages
 * point at the same page in every locale, so they must be explicit paths.
 *
 * Pages that define their own `alternates` must include the canonical too —
 * the App Router replaces the `alternates` object wholesale per segment
 * instead of merging it with the parent's.
 */
export function localeAlternates(path: string): NonNullable<Metadata['alternates']> {
  const languages: Record<string, string> = {}
  for (const locale of locales) {
    languages[locale] = `/${locale}${path}`
  }
  languages['x-default'] = `/${defaultLocale}${path}`
  return { canonical: './', languages }
}
