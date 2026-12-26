"use client"

import Image from "next/image"
import { ArrowUpRight, Gift, ShoppingBag } from "lucide-react"
import { useI18n } from "@/components/i18n/provider"
import { LocaleLink } from "@/components/i18n/locale-link"
import { interpolate } from "@/lib/i18n/shared"
import { cn, formatCompactNumber, safeImageUrl } from "@/lib/utils"
import type { CommunityPostKind, CommunityProductEmbed } from "@/types/community"

/** System-post visuals for `redemption`/`restock` feed entries: the lead
 * icon tile that replaces the author avatar, the product embed card, and
 * the fallback line for a deleted product. User posts never render any of
 * these — callers gate on `post.kind !== "user"`. */

type SystemKind = Exclude<CommunityPostKind, "user">

const TILE_SIZES = {
  /** Feed card and detail phone row: 36px on phone, 40px from sm up. */
  responsive: { box: "size-9 sm:size-10", icon: "size-[18px] sm:size-5" },
  36: { box: "size-9", icon: "size-[18px]" },
  56: { box: "size-14", icon: "size-7" },
} as const

/** Dark-gold icon tile that replaces the author avatar on system posts:
 * gift for redemptions, bag for restocks. */
export function SystemPostIconTile({
  kind,
  size = "responsive",
  className,
}: Readonly<{
  kind: SystemKind
  size?: keyof typeof TILE_SIZES
  className?: string
}>) {
  const Icon = kind === "redemption" ? Gift : ShoppingBag
  const sizing = TILE_SIZES[size]
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-[10px] bg-gold-shadow",
        sizing.box,
        className,
      )}
    >
      <Icon className={cn("text-gold", sizing.icon)} aria-hidden="true" />
    </span>
  )
}

/** Muted kind label for the post header ("redeemed a reward" / "redeemed" /
 * "restocked"). The redemption wording shortens on phone; restock reads the
 * same at every width. Renders inline so callers can append a separator and
 * the relative time. */
export function SystemPostKindLabel({ kind }: Readonly<{ kind: SystemKind }>) {
  const { dictionary } = useI18n()
  if (kind === "restock") return <>{dictionary.community.restocked}</>
  return (
    <>
      <span className="sm:hidden">{dictionary.community.redeemed}</span>
      <span className="hidden sm:inline">{dictionary.community.redeemedAReward}</span>
    </>
  )
}

/** Fallback for a system post whose product row is gone or soft-deleted:
 * no embed card, just enough context that the post is not confusingly empty. */
export function RewardUnavailableLine() {
  const { dictionary } = useI18n()
  return <p className="text-[13px] italic text-muted-foreground">{dictionary.community.rewardUnavailable}</p>
}

function EmbedThumb({ image, name }: Readonly<{ image: string | null; name: string }>) {
  const src = safeImageUrl(image)
  if (!src) {
    // Same fallback as the shop redemption history thumbnails.
    return (
      <span
        aria-hidden="true"
        className="flex size-11 shrink-0 items-center justify-center rounded-[8px] bg-muted sm:size-16"
      >
        <ShoppingBag className="size-5 text-muted-foreground" aria-hidden="true" />
      </span>
    )
  }
  // Product images are Cloudinary-hosted, same treatment as post media.
  return (
    <Image
      src={src}
      alt={name}
      width={64}
      height={64}
      className="size-11 shrink-0 rounded-[8px] object-cover sm:size-16"
    />
  )
}

/** Product embed for redemption/restock posts. The whole card is the product
 * link — the "View reward" pill is the visual affordance on desktop, a plain
 * arrow on phone — so there is exactly one interactive element and no nested
 * links inside the post card. Responsive layout is pure Tailwind: compact
 * below sm, full meta column from sm up. */
export function PostEmbedCard({
  kind,
  product,
}: Readonly<{
  kind: SystemKind
  product: CommunityProductEmbed
}>) {
  const { dictionary } = useI18n()
  const t = dictionary.community
  // The slug route cannot resolve numeric ids, so slugless products land on
  // the shop root instead.
  const href = product.slug ? `/shop/${product.slug}` : "/shop"
  const cost = `${formatCompactNumber(product.price)} ${t.pts}`

  // Desktop meta line: kind-specific stock wording, replaced by "Out of
  // stock" at zero and dropped entirely when the product tracks no stock.
  let desktopStockLine: string | null = null
  if (product.stock !== null) {
    desktopStockLine =
      product.stock === 0
        ? t.outOfStock
        : interpolate(kind === "restock" ? t.restockedInStock : t.leftInStock, { n: product.stock })
  }

  // Phone compacts everything into one gold line under the name:
  // "{compact} pts · {n} left" — "in stock" wording for restocks, stock
  // part omitted when untracked, zero renders as "0 left"/"0 in stock".
  let phoneStockPart: string | null = null
  if (product.stock !== null) {
    phoneStockPart = interpolate(kind === "restock" ? t.inStockCount : t.compactLeft, {
      n: product.stock,
    })
  }

  return (
    <LocaleLink
      href={href}
      className="group block rounded-[12px] border border-border outline-none transition-colors focus-visible:ring-2 focus-visible:ring-gold"
    >
      <div className="flex items-center gap-3 p-3">
        <EmbedThumb image={product.image} name={product.name} />

        <div className="flex min-w-0 flex-1 flex-col justify-center gap-0.5 leading-tight">
          <p className="truncate text-[13px] font-semibold text-foreground sm:text-[15px]">
            {product.name}
          </p>
          {desktopStockLine && (
            <p className="hidden truncate text-[13px] text-muted-foreground sm:block">
              {desktopStockLine}
            </p>
          )}
          <p className="truncate text-[12px] font-medium text-gold sm:font-mono sm:text-[13px]">
            {cost}
            {phoneStockPart && <span className="sm:hidden"> · {phoneStockPart}</span>}
          </p>
        </div>

        <ArrowUpRight className="size-4 shrink-0 text-muted-foreground sm:hidden" aria-hidden="true" />
        <span className="hidden h-8 shrink-0 items-center gap-1 rounded-full bg-secondary px-3 text-[13px] font-medium text-foreground transition-colors group-hover:bg-accent group-hover:text-accent-foreground sm:flex">
          {t.viewReward}
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </span>
      </div>
    </LocaleLink>
  )
}
