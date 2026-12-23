import { Analytics } from '@vercel/analytics/next'
import Script from 'next/script'
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { notFound } from 'next/navigation'
import { SideDecor } from '@/components/side-decor'
import { UserProvider } from '@/components/user-provider'
import { I18nProvider } from '@/components/i18n/provider'
import { getCurrentUser } from '@/lib/auth'
import { GA_MEASUREMENT_ID } from '@/lib/analytics'
import { dictionaries, hasLocale, locales, type Locale } from '@/lib/i18n'
import { ogAlternateLocale, ogLocale } from '@/lib/seo'
import '../globals.css'

const geistSans = Geist({ subsets: ['latin'], variable: '--font-geist-sans' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })

export const viewport: Viewport = {
  colorScheme: 'light',
  userScalable: true,
  themeColor: [{ media: '(prefers-color-scheme: light)', color: 'white' }],
}

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }))
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const locale: Locale = lang
  const title = `Luisardito — ${dictionaries[locale].landing.title}`
  const description = dictionaries[locale].landing.description
  return {
    metadataBase: new URL('https://luisardito.com'),
    title,
    description,
    icons: { icon: '/icon.svg' },
    // `./` resolves against the current request pathname at render time, so
    // every page in the tree gets a correct self-referential canonical and
    // og:url instead of pointing back at the locale home.
    alternates: { canonical: './' },
    openGraph: {
      title,
      description,
      url: './',
      siteName: 'Luisardito',
      locale: ogLocale(locale),
      alternateLocale: ogAlternateLocale(locale),
      type: 'website',
    },
    // No openGraph.images or twitter.images here: the file-convention
    // `opengraph-image.png` in this segment supplies them (Twitter inherits
    // the OG image, title, and description automatically).
    twitter: {
      card: 'summary_large_image',
    },
  }
}

export default async function RootLayout({ children, params }: Readonly<{ children: React.ReactNode; params: Promise<{ lang: string }> }>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const user = await getCurrentUser()
  return (
    <html lang={lang} className={`${geistSans.variable} ${geistMono.variable} bg-background`}>
      <head>
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} strategy="afterInteractive" />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', ${JSON.stringify(GA_MEASUREMENT_ID)});
          `}
        </Script>
        {process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID && (
          <Script
            src="/u/script.js"
            data-website-id={process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID}
            data-performance="true"
            strategy="afterInteractive"
          />
        )}
      </head>
      <body className="font-sans antialiased">
        <I18nProvider locale={lang} dictionary={dictionaries[lang]}>
          <UserProvider user={user}>
            <SideDecor side="left" />
            <SideDecor side="right" />
            {children}
          </UserProvider>
        </I18nProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
