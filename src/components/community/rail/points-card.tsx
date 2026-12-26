import Link from "next/link"
import { ShoppingBag, TrendingUp } from "lucide-react"
import { getKickOAuthUrl } from "@/lib/kick-auth"
import { interpolate } from "@/lib/i18n/shared"
import { formatCompactNumber } from "@/lib/utils"
import type { MyLeaderboardPosition } from "@/lib/leaderboard"
import type { Dictionary } from "@/lib/i18n/shared"

/** "Your points" rail card. Logged-in users see balance, weekly delta and
 * rank (when they have a leaderboard row); guests get the Kick login
 * prompt instead. Shop links are plain relative hrefs, same mechanism
 * the site sidebar uses for its nav links. */
export function PointsCard({
  loggedIn,
  entry,
  dictionary,
}: Readonly<{
  loggedIn: boolean
  entry: MyLeaderboardPosition | null
  dictionary: Dictionary
}>) {
  const week = entry?.points_this_week ?? 0

  return (
    <section className="rounded-2xl bg-card p-5">
      <h2 className="text-[17px] font-medium text-card-foreground">
        {dictionary.community.yourPoints}
      </h2>

      {loggedIn ? (
        <div className="mt-3 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[32px] font-semibold leading-none tabular-nums text-gold">
                {formatCompactNumber(entry?.puntos ?? 0)}
              </span>
              <span className="text-[15px] text-muted-foreground">{dictionary.community.pts}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
              <TrendingUp className="size-3.5 text-[#588c23]" aria-hidden="true" />
              <span>
                {interpolate(dictionary.community.pointsThisWeek, { n: formatCompactNumber(week) })}
                {entry && ` · ${interpolate(dictionary.community.rank, { n: entry.position })}`}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/shop"
              className="flex h-8 items-center gap-1.5 rounded-full bg-foreground px-3.5 text-[13px] font-medium text-background transition-opacity hover:opacity-85"
            >
              <ShoppingBag className="size-4" aria-hidden="true" />
              {dictionary.community.redeemInShop}
            </Link>
            <Link
              href="/shop/historial"
              className="flex h-8 items-center rounded-full bg-background px-3.5 text-[13px] font-medium text-foreground transition-colors hover:bg-secondary"
            >
              {dictionary.community.history}
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-3 flex flex-col gap-3">
          <p className="text-[13px] text-muted-foreground">
            {dictionary.community.loginToSeePoints}
          </p>
          <a
            href={getKickOAuthUrl()}
            className="flex h-8 w-fit items-center rounded-full bg-foreground px-4 text-[13px] font-medium text-background transition-opacity hover:opacity-85"
          >
            {dictionary.common.login}
          </a>
        </div>
      )}
    </section>
  )
}
