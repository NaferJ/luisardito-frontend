import type { MetadataRoute } from 'next'
import { locales } from '@/lib/i18n'

const baseUrl = 'https://luisardito.com'

// Public, indexable routes without the locale prefix. Dynamic product pages
// are intentionally not covered yet — they need a backend fetch at runtime.
const publicPaths = [
  '',
  '/shop',
  '/community',
  '/changelog',
  '/info',
  '/shop/comandos',
  '/shop/promociones',
  '/shop/leaderboard',
]

export default function sitemap(): MetadataRoute.Sitemap {
  return locales.flatMap((locale) =>
    publicPaths.map((path) => ({
      url: `${baseUrl}/${locale}${path}`,
    })),
  )
}
