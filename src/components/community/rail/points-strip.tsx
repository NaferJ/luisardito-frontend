import Link from "next/link"
import { ShoppingBag, TrendingUp } from "lucide-react"
import { formatCompactNumber } from "@/lib/utils"
import type { MyLeaderboardPosition } from "@/lib/leaderboard"
import type { Dictionary } from "@/lib/i18n/shared"

/** Compact points strip for phone/tablet — the rail is hidden below xl,
 * so logged-in users get their balance and weekly delta as a slim card
 * on top of the feed column. Only rendered when /me returned a row. */
export function PointsStrip({
  entry,
  dictionary,
}: Readonly<{
  entry: MyLeaderboardPosition
  dictionary: Dictionary
}>) {
  return (
    <div className="border-b border-border px-4 py-3 xl:hidden">
      <div className="flex h-16 items-center gap-3 rounded-2xl bg-card px-4">
        <span className="font-mono text-[20px] font-semibold tabular-nums text-gold">
          {formatCompactNumber(entry.puntos)}
        </span>
        <span className="text-[12px] text-muted-foreground">{dictionary.community.pts}</span>
        <span className="flex items-center gap-1 font-mono text-[12px] tabular-nums text-muted-foreground">
          <TrendingUp className="size-3 text-[#588c23]" aria-hidden="true" />
          +{formatCompactNumber(entry.points_this_week ?? 0)}
        </span>
        <Link
          href="/shop"
          className="ml-auto flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-foreground px-3.5 text-[13px] font-medium text-background transition-opacity hover:opacity-85"
        >
          <ShoppingBag className="size-4" aria-hidden="true" />
          {dictionary.community.redeem}
        </Link>
      </div>
    </div>
  )
}
