import Link from "next/link"
import { CommunityAvatar } from "@/components/community/community-author"
import { cn, formatCompactNumber } from "@/lib/utils"
import type { CommunityTopEarner } from "@/types/community"
import type { Dictionary } from "@/lib/i18n/shared"

/** "Top earners" rail card — the weekly mini-leaderboard. Hidden when
 * the backend returns no rows. */
export function TopEarnersCard({
  earners,
  dictionary,
}: Readonly<{
  earners: CommunityTopEarner[]
  dictionary: Dictionary
}>) {
  if (earners.length === 0) return null

  return (
    <section className="rounded-2xl bg-card p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-[17px] font-medium text-card-foreground">
          {dictionary.community.topEarners}
        </h2>
        <span className="text-[13px] text-muted-foreground">{dictionary.community.thisWeek}</span>
      </div>
      <ul className="mt-3 flex flex-col gap-3">
        {earners.map((earner) => (
          <li key={earner.user.id} className="flex h-9 items-center gap-3">
            <span
              className={cn(
                "w-4 shrink-0 text-center font-mono text-[13px] tabular-nums",
                earner.position === 1 ? "text-gold" : "text-muted-foreground",
              )}
            >
              {earner.position}
            </span>
            <CommunityAvatar author={earner.user} size={36} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-[13px] font-medium text-card-foreground">
                {earner.user.nickname}
              </span>
              <span className="text-[13px] tabular-nums text-gold">
                {formatCompactNumber(earner.points)}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <Link
        href="/shop/leaderboard"
        className="mt-3 block text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        {dictionary.community.seeFullLeaderboard}
      </Link>
    </section>
  )
}
