"use client"

import { BadgeCheck, Code, ShieldCheck } from "lucide-react"
import { useI18n } from "@/components/i18n/provider"
import { BadgeHoverLabel } from "@/components/ui/badge-hover-label"
import { avatarColors } from "@/lib/nav-data"
import { cn, safeImageUrl } from "@/lib/utils"
import type { CommunityAuthor } from "@/types/community"

/** Round author avatar: the image when the author has one, otherwise a
 * colored initial fallback keyed by author id — the same treatment as the
 * feed card, in whatever size the caller needs. */
export function CommunityAvatar({
  author,
  size = 40,
  className,
}: Readonly<{
  /** Loose shape so rail cards can pass redemption/earner users, which
   * carry no badge. */
  author: Pick<CommunityAuthor, "id" | "nickname" | "avatar"> | null
  size?: 28 | 32 | 36 | 40 | 56
  className?: string
}>) {
  const src = safeImageUrl(author?.avatar)
  const sizing = {
    28: { box: "size-7", text: "text-[11px]" },
    32: { box: "size-8", text: "text-[13px]" },
    36: { box: "size-9", text: "text-[14px]" },
    40: { box: "size-10", text: "text-[15px]" },
    56: { box: "size-14", text: "text-[20px]" },
  }[size]
  if (src) {
    // Arbitrary avatar hosts (Kick CDN etc.), same treatment as the sidebar pill.
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        width={size}
        height={size}
        className={cn("shrink-0 rounded-full object-cover", sizing.box, className)}
      />
    )
  }
  const initial = (author?.nickname ?? "?").charAt(0).toUpperCase()
  const color = avatarColors[(author?.id ?? 0) % avatarColors.length]
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full font-semibold text-background",
        sizing.box,
        sizing.text,
        color,
        className,
      )}
    >
      {initial}
    </span>
  )
}

/** Icon + tooltip badge for creator/mod/dev authors, identical to the feed
 * card treatment. */
export function AuthorBadgeIcon({ badge }: Readonly<{ badge: CommunityAuthor["badge"] }>) {
  const { dictionary } = useI18n()
  if (!badge) return null
  const config = {
    creator: { label: dictionary.community.badgeCreator, Icon: BadgeCheck, className: "text-gold" },
    mod: { label: dictionary.community.badgeMod, Icon: ShieldCheck, className: "text-muted-foreground" },
    dev: { label: dictionary.community.badgeDev, Icon: Code, className: "text-muted-foreground" },
  }[badge]
  return (
    <BadgeHoverLabel label={config.label}>
      <config.Icon className={cn("size-4", config.className)} aria-hidden="true" />
    </BadgeHoverLabel>
  )
}

/** Visible role pill for the overlay meta column: same iconography as the
 * feed badge, with the localized label written out instead of a tooltip. */
export function AuthorBadgePill({ badge }: Readonly<{ badge: CommunityAuthor["badge"] }>) {
  const { dictionary } = useI18n()
  if (!badge) return null
  const config = {
    creator: { label: dictionary.community.badgeCreator, Icon: BadgeCheck, className: "text-gold" },
    mod: { label: dictionary.community.badgeMod, Icon: ShieldCheck, className: "text-muted-foreground" },
    dev: { label: dictionary.community.badgeDev, Icon: Code, className: "text-muted-foreground" },
  }[badge]
  return (
    <span className="inline-flex w-fit items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground">
      <config.Icon className={cn("size-3.5", config.className)} aria-hidden="true" />
      {config.label}
    </span>
  )
}
