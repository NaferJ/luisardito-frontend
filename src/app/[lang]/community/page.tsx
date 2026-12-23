import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SiteShell } from "@/components/site-shell"
import { CommunityFeed } from "@/components/community/community-feed"
import { getCommunityFeed } from "@/lib/community"
import { dictionaries, getDictionary, hasLocale, type Locale } from "@/lib/i18n"
import { localeAlternates } from "@/lib/seo"
import type { CommunityFeedPage } from "@/types/community"

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const locale: Locale = lang
  return {
    title: `${dictionaries[locale].community.title} — Luisardito`,
    description: dictionaries[locale].community.description,
    alternates: localeAlternates('/community'),
  }
}

export default async function CommunityPage() {
  const dictionary = await getDictionary()

  // The feed must not take the whole page down when the backend is out —
  // the client renders an error state with a Retry that refetches page 1.
  let feed: CommunityFeedPage | null = null
  let feedError = false
  try {
    feed = await getCommunityFeed({ page: 1, limit: 20 })
  } catch {
    feedError = true
  }

  return (
    <SiteShell>
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-baseline gap-2">
          <h1 className="text-[15px] font-medium text-foreground">{dictionary.community.title}</h1>
          <p className="text-[15px] text-muted-foreground">{dictionary.community.description}</p>
        </div>
        <div className="xl:flex xl:gap-8">
          <section className="w-full xl:max-w-[680px] xl:border-x xl:border-border">
            <CommunityFeed initialData={feed} initialError={feedError} />
          </section>
          {/* Right rail reserved for NAF-63 — intentionally empty for now. */}
          <aside className="hidden w-[380px] shrink-0 xl:block" />
        </div>
      </div>
    </SiteShell>
  )
}
