import { LiveBanner } from "@/components/community/rail/live-banner"
import { PointsCard } from "@/components/community/rail/points-card"
import { RecentRedemptionsCard } from "@/components/community/rail/recent-redemptions"
import { TopEarnersCard } from "@/components/community/rail/top-earners"
import { CommunitySearchBox } from "@/components/community/search-box"
import type { BroadcasterInfo } from "@/lib/broadcaster"
import type { MyLeaderboardPosition } from "@/lib/leaderboard"
import type { CommunityRecentRedemption, CommunityTopEarner } from "@/types/community"
import type { Dictionary } from "@/lib/i18n/shared"

/** Desktop right rail for the community page (xl and up). The search box
 * always renders at the top; every other card renders only when its data
 * is available — a failed fetch simply drops that card, the rail never
 * blocks the feed. */
export function CommunityRail({
  broadcaster,
  loggedIn,
  myPosition,
  redemptions,
  topEarners,
  locale,
  dictionary,
}: Readonly<{
  broadcaster: BroadcasterInfo | null
  loggedIn: boolean
  myPosition: MyLeaderboardPosition | null
  redemptions: CommunityRecentRedemption[]
  topEarners: CommunityTopEarner[]
  locale: string
  dictionary: Dictionary
}>) {
  return (
    <div className="flex flex-col gap-4">
      <CommunitySearchBox />
      {broadcaster?.stream?.is_live && (
        <LiveBanner
          channelUrl={broadcaster.channel_url}
          stream={broadcaster.stream}
          dictionary={dictionary}
        />
      )}
      <PointsCard loggedIn={loggedIn} entry={myPosition} dictionary={dictionary} />
      <RecentRedemptionsCard redemptions={redemptions} locale={locale} dictionary={dictionary} />
      <TopEarnersCard earners={topEarners} dictionary={dictionary} />
    </div>
  )
}
