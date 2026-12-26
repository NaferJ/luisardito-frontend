import { Gift } from "lucide-react"
import { CommunityAvatar } from "@/components/community/community-author"
import { formatRelativeTime } from "@/lib/relative-time"
import { formatCompactNumber } from "@/lib/utils"
import type { CommunityRecentRedemption } from "@/types/community"
import type { Dictionary } from "@/lib/i18n/shared"

/** "Recent redemptions" rail card — hidden entirely when the backend
 * returns no rows. */
export function RecentRedemptionsCard({
  redemptions,
  locale,
  dictionary,
}: Readonly<{
  redemptions: CommunityRecentRedemption[]
  locale: string
  dictionary: Dictionary
}>) {
  if (redemptions.length === 0) return null
  const timeLabels = {
    now: dictionary.community.timeNow,
    minutes: dictionary.community.timeMinutes,
    hours: dictionary.community.timeHours,
    days: dictionary.community.timeDays,
  }

  return (
    <section className="rounded-2xl bg-card p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-[17px] font-medium text-card-foreground">
          {dictionary.community.recentRedemptions}
        </h2>
        <Gift className="size-[18px] text-muted-foreground" aria-hidden="true" />
      </div>
      <ul className="mt-3 flex flex-col gap-3">
        {redemptions.map((redemption) => (
          <li key={redemption.id} className="flex h-8 items-center gap-2.5">
            <CommunityAvatar author={redemption.user} size={28} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium leading-tight text-card-foreground">
                {redemption.product?.name ?? dictionary.community.reward}
              </p>
              <p className="truncate text-[12px] leading-tight text-muted-foreground">
                {redemption.user?.nickname ?? dictionary.common.user} ·{" "}
                <time dateTime={redemption.created_at}>
                  {formatRelativeTime(redemption.created_at, locale, timeLabels)}
                </time>
              </p>
            </div>
            {redemption.cost_points !== null && (
              <span className="shrink-0 font-mono text-[13px] font-semibold tabular-nums text-gold">
                {formatCompactNumber(redemption.cost_points)}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
