"use client"

import { useI18n } from "@/components/i18n/provider"
import { LocaleLink } from "@/components/i18n/locale-link"
import { CommunityAvatar } from "@/components/community/community-author"
import { useFeedOrder } from "@/components/community/feed-order-provider"
import { formatRelativeTime } from "@/lib/relative-time"
import type { CommunityPost } from "@/types/community"

const RAIL_LIMIT = 8

/** "More posts" rail: mini rows reused from the feed ordering the context
 * already carries (no extra fetch in the overlay). On a hard-loaded post
 * page the context is empty, so the server passes page-1 posts as a
 * fallback prop. Rows are plain links — each one opens its own overlay. */
export function MorePostsRail({
  currentPostId,
  fallbackPosts = [],
}: Readonly<{
  currentPostId: number
  fallbackPosts?: CommunityPost[]
}>) {
  const { dictionary, locale } = useI18n()
  const { posts } = useFeedOrder()
  const source = posts.length > 0 ? posts : fallbackPosts
  const rows = source.filter((post) => post.id !== currentPostId).slice(0, RAIL_LIMIT)

  if (rows.length === 0) return null

  const timeLabels = {
    now: dictionary.community.timeNow,
    minutes: dictionary.community.timeMinutes,
    hours: dictionary.community.timeHours,
    days: dictionary.community.timeDays,
  }

  return (
    <nav aria-label={dictionary.community.morePosts} className="flex flex-col">
      <h2 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {dictionary.community.morePosts}
      </h2>
      <div className="mt-2 divide-y divide-border">
        {rows.map((post) => (
          <LocaleLink
            key={post.id}
            href={`/community/post/${post.id}`}
            className="flex items-start gap-2.5 py-3 transition-colors hover:bg-accent/50"
          >
            <CommunityAvatar author={post.author} size={32} />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="flex items-baseline justify-between gap-2">
                <span className="truncate text-[13px] font-semibold text-foreground">
                  {post.author?.nickname ?? dictionary.common.user}
                </span>
                <span className="shrink-0 text-[11px] text-muted-foreground">
                  <time dateTime={post.creado} suppressHydrationWarning>
                    {formatRelativeTime(post.creado, locale, timeLabels)}
                  </time>
                </span>
              </span>
              <span className="truncate text-[13px] text-muted-foreground">{post.body}</span>
            </span>
          </LocaleLink>
        ))}
      </div>
    </nav>
  )
}
