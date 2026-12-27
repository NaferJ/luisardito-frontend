import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SiteShell } from "@/components/site-shell"
import { CommunityFeed } from "@/components/community/community-feed"
import { CommunitySearchBox } from "@/components/community/search-box"
import { CommunityRail } from "@/components/community/rail/community-rail"
import { PointsStrip } from "@/components/community/rail/points-strip"
import { getCommunityFeed, getRecentRedemptions, getWeeklyTopEarners } from "@/lib/community"
import { getBroadcasterInfo } from "@/lib/broadcaster"
import { getCurrentUser } from "@/lib/auth"
import { getMyLeaderboardPosition } from "@/lib/leaderboard"
import { dictionaries, getDictionary, getRequestLocale, hasLocale, type Locale } from "@/lib/i18n"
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
  const locale = await getRequestLocale()
  const user = await getCurrentUser()

  // Every data source fails independently: the feed falls back to a client
  // error state, and each rail card just doesn't render when its fetch fails.
  const [feedResult, broadcasterResult, redemptionsResult, earnersResult, meResult] =
    await Promise.allSettled([
      getCommunityFeed({ page: 1, limit: 20 }),
      getBroadcasterInfo(),
      getRecentRedemptions(4),
      getWeeklyTopEarners(5),
      user ? getMyLeaderboardPosition() : Promise.resolve(null),
    ])

  const feed: CommunityFeedPage | null =
    feedResult.status === "fulfilled" ? feedResult.value : null
  const feedError = feedResult.status === "rejected"
  const myPosition = meResult.status === "fulfilled" ? meResult.value : null

  return (
    <SiteShell>
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-baseline gap-2">
          <h1 className="text-[15px] font-medium text-foreground">{dictionary.community.title}</h1>
          <p className="text-[15px] text-muted-foreground">{dictionary.community.description}</p>
        </div>
        <div className="xl:flex xl:gap-8">
          <section className="w-full xl:max-w-[680px] xl:border-x xl:border-border">
            {user && myPosition && <PointsStrip entry={myPosition} dictionary={dictionary} />}
            {/* Below xl the rail (with its own search box) is hidden, so the
                feed column gets an inline copy above the composer — same
                conditional-render pattern as the phone points strip. */}
            <div className="border-b border-border px-4 py-3 xl:hidden">
              <CommunitySearchBox />
            </div>
            <CommunityFeed initialData={feed} initialError={feedError} />
          </section>
          <aside className="hidden w-[380px] shrink-0 xl:block">
            <CommunityRail
              broadcaster={broadcasterResult.status === "fulfilled" ? broadcasterResult.value : null}
              loggedIn={user !== null}
              myPosition={myPosition}
              redemptions={redemptionsResult.status === "fulfilled" ? redemptionsResult.value : []}
              topEarners={earnersResult.status === "fulfilled" ? earnersResult.value : []}
              locale={locale}
              dictionary={dictionary}
            />
          </aside>
        </div>
      </div>
    </SiteShell>
  )
}
