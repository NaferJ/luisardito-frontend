"use client"

import { Fragment, type ReactNode } from "react"
import Image from "next/image"
import { BadgeCheck, Code, MessageCircle, Pin, ShieldCheck } from "lucide-react"
import { useI18n } from "@/components/i18n/provider"
import { BadgeHoverLabel } from "@/components/ui/badge-hover-label"
import { LikeButton } from "@/components/community/like-button"
import { avatarColors } from "@/lib/nav-data"
import { formatRelativeTime } from "@/lib/relative-time"
import { interpolate } from "@/lib/i18n/shared"
import { cn, safeImageUrl } from "@/lib/utils"
import type { CommunityAuthor, CommunityMedia, CommunityPost } from "@/types/community"
import type { Dictionary } from "@/lib/i18n/shared"

const HASHTAG = /^#[\p{L}\p{N}_]+$/u

/** Renders post body with hashtags tinted gold. Runs client-side; tags are
 * plain text, not links. */
function renderBody(body: string): ReactNode {
  return body
    .split(/(#[\p{L}\p{N}_]+)/u)
    .map((part, index) =>
      HASHTAG.test(part) ? (
        <span key={index} className="font-medium text-gold">
          {part}
        </span>
      ) : (
        <Fragment key={index}>{part}</Fragment>
      ),
    )
}

function AuthorAvatar({ author }: Readonly<{ author: CommunityAuthor | null }>) {
  const src = safeImageUrl(author?.avatar)
  if (src) {
    // Arbitrary avatar hosts (Kick CDN etc.), same treatment as the sidebar pill.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" width={40} height={40} className="size-10 shrink-0 rounded-full object-cover" />
  }
  const initial = (author?.nickname ?? "?").charAt(0).toUpperCase()
  const color = avatarColors[(author?.id ?? 0) % avatarColors.length]
  return (
    <span
      aria-hidden="true"
      className={cn("flex size-10 shrink-0 items-center justify-center rounded-full text-[15px] font-semibold text-background", color)}
    >
      {initial}
    </span>
  )
}

function BadgeIcon({ badge, dictionary }: Readonly<{ badge: CommunityAuthor["badge"]; dictionary: Dictionary }>) {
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

function PostMedia({ media, alt }: Readonly<{ media: CommunityMedia[]; alt: string }>) {
  // Video items are skipped until the video player ships.
  const images = media
    .filter((item) => item.type === "image")
    .map((item) => ({ ...item, url: safeImageUrl(item.url) }))
    .filter((item): item is CommunityMedia & { url: string } => Boolean(item.url))
  if (images.length === 0) return null

  if (images.length === 1) {
    const image = images[0]
    return (
      <Image
        src={image.url}
        alt={alt}
        width={image.width ?? 1200}
        height={image.height ?? 675}
        sizes="(min-width: 1280px) 640px, 100vw"
        className="h-auto max-h-[510px] w-full rounded-2xl border border-border object-cover"
      />
    )
  }

  return (
    <div className="grid grid-cols-2 gap-0.5 overflow-hidden rounded-2xl border border-border">
      {images.slice(0, 4).map((image, index) => (
        <div key={index} className="relative aspect-square">
          <Image
            src={image.url}
            alt={alt}
            fill
            sizes="(min-width: 1280px) 320px, 50vw"
            className="object-cover"
          />
        </div>
      ))}
    </div>
  )
}

export function CommunityPostCard({ post }: Readonly<{ post: CommunityPost }>) {
  const { dictionary, locale } = useI18n()
  const author = post.author
  const timeLabels = {
    now: dictionary.community.timeNow,
    minutes: dictionary.community.timeMinutes,
    hours: dictionary.community.timeHours,
    days: dictionary.community.timeDays,
  }

  return (
    <article className="flex gap-3 px-5 py-4">
      <AuthorAvatar author={author} />
      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        {post.pinned && (
          <span className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
            <Pin className="size-3.5" aria-hidden="true" />
            {dictionary.community.pinned}
          </span>
        )}

        <div className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-[15px] font-semibold text-foreground">
            {author?.nickname ?? dictionary.common.user}
          </span>
          <BadgeIcon badge={author?.badge ?? null} dictionary={dictionary} />
          <span className="min-w-0 truncate text-[13px] text-muted-foreground">
            {author && `@${author.nickname} · `}
            <time dateTime={post.creado} suppressHydrationWarning>
              {formatRelativeTime(post.creado, locale, timeLabels)}
            </time>
          </span>
        </div>

        <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-foreground [overflow-wrap:anywhere]">
          {renderBody(post.body)}
        </p>

        <PostMedia media={post.media} alt={dictionary.community.postImage} />

        <div className="flex items-center gap-6">
          <span
            className="flex items-center gap-1.5 text-[12px] text-muted-foreground"
            aria-label={interpolate(dictionary.community.repliesAria, { count: post.comment_count })}
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            {post.comment_count}
          </span>
          <LikeButton postId={post.id} initialLiked={post.viewer_liked} initialCount={post.like_count} />
        </div>
      </div>
    </article>
  )
}
