"use client"

import { MessageCircle, Pin } from "lucide-react"
import { useI18n } from "@/components/i18n/provider"
import { LocaleLink } from "@/components/i18n/locale-link"
import { CommunityAvatar, AuthorBadgeIcon } from "@/components/community/community-author"
import {
  PostEmbedCard,
  RewardUnavailableLine,
  SystemPostIconTile,
  SystemPostKindLabel,
} from "@/components/community/embed-card"
import { PostBody } from "@/components/community/post-body"
import { PostMedia } from "@/components/community/post-media"
import { LikeButton } from "@/components/community/like-button"
import { SaveButton } from "@/components/community/save-button"
import { ShareButton } from "@/components/community/share-button"
import { ReportMenu } from "@/components/community/report-menu"
import { PostPoll } from "@/components/community/post-poll"
import { formatRelativeTime } from "@/lib/relative-time"
import { interpolate } from "@/lib/i18n/shared"
import type { CommunityPost } from "@/types/community"

/** Feed card for a community post. The body, media and replies count link
 * to the post overlay route (intercepted into the modal on soft nav);
 * the like button stays outside the links so it never triggers
 * navigation. The optional `highlight` (active search query) is threaded
 * into the body renderer, which wraps exact matches in gold marks. */
export function CommunityPostCard({
  post,
  highlight,
}: Readonly<{ post: CommunityPost; highlight?: string }>) {
  const { dictionary, locale } = useI18n()
  const author = post.author
  const postHref = `/community/post/${post.id}`
  const timeLabels = {
    now: dictionary.community.timeNow,
    minutes: dictionary.community.timeMinutes,
    hours: dictionary.community.timeHours,
    days: dictionary.community.timeDays,
  }
  // System posts (redemption/restock) lead with an icon tile instead of the
  // author avatar. Restocks are authorless and use the shop name; redemptions
  // keep the real user's name and badge.
  const systemKind = post.kind === "user" ? null : post.kind
  const displayName =
    post.kind === "restock"
      ? dictionary.community.shopName
      : (author?.nickname ?? dictionary.common.user)

  return (
    <article className="flex gap-3 px-5 py-4">
      {systemKind ? (
        <SystemPostIconTile kind={systemKind} />
      ) : (
        <CommunityAvatar author={author} size={40} />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        {post.pinned && (
          <span className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
            <Pin className="size-3.5" aria-hidden="true" />
            {dictionary.community.pinned}
          </span>
        )}

        <div className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-[15px] font-semibold text-foreground">
            {displayName}
          </span>
          <AuthorBadgeIcon badge={author?.badge ?? null} />
          <span className="min-w-0 truncate text-[13px] text-muted-foreground">
            {systemKind ? (
              <>
                <SystemPostKindLabel kind={systemKind} />
                {" · "}
              </>
            ) : (
              author && `@${author.nickname} · `
            )}
            <time dateTime={post.creado} suppressHydrationWarning>
              {formatRelativeTime(post.creado, locale, timeLabels)}
            </time>
          </span>
        </div>

        {post.body && (
          <LocaleLink href={postHref} className="block rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-gold">
            <PostBody body={post.body} highlight={highlight} />
          </LocaleLink>
        )}

        {systemKind &&
          (post.product ? (
            <PostEmbedCard kind={systemKind} product={post.product} />
          ) : (
            <RewardUnavailableLine />
          ))}

        {post.media.some((item) => item.type === "image") && (
          <LocaleLink href={postHref} className="block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-gold">
            <PostMedia media={post.media} alt={dictionary.community.postImage} />
          </LocaleLink>
        )}

        {post.poll && <PostPoll postId={post.id} poll={post.poll} />}

        <div className="flex items-center gap-4 sm:gap-6">
          <LocaleLink
            href={postHref}
            className="flex items-center gap-1.5 text-[12px] text-muted-foreground transition-colors hover:text-foreground"
            aria-label={interpolate(dictionary.community.repliesAria, { count: post.comment_count })}
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            {post.comment_count}
          </LocaleLink>
          <LikeButton postId={post.id} initialLiked={post.viewer_liked} initialCount={post.like_count} />
          <SaveButton postId={post.id} initialSaved={post.viewer_saved} initialCount={post.save_count} />
          <ShareButton postId={post.id} />
          <ReportMenu targetType="post" targetId={post.id} className="ml-auto" />
        </div>
      </div>
    </article>
  )
}
