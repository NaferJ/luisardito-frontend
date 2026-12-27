"use client"

import { useRef, useState } from "react"
import { Bookmark, CalendarDays, Heart, MessageCircle } from "lucide-react"
import { useI18n } from "@/components/i18n/provider"
import { CommunityAvatar, AuthorBadgeIcon, AuthorBadgePill } from "@/components/community/community-author"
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
import { CommentThread } from "@/components/community/comment-thread"
import { CommentComposer } from "@/components/community/comment-composer"
import { MorePostsRail } from "@/components/community/more-posts-rail"
import { interpolate } from "@/lib/i18n/shared"
import type { CommunityComment, CommunityPost, CommunityPostDetail } from "@/types/community"

/** Inserts a freshly posted comment into the tree. The backend threads
 * replies onto their top-level ancestor, so `parent_id` on the response
 * always points at a root-level comment (or is null). If the parent is
 * somehow missing from the loaded tree, the comment lands at the root
 * rather than disappearing. */
function insertComment(tree: CommunityComment[], comment: CommunityComment): CommunityComment[] {
  if (comment.parent_id === null) return [...tree, comment]
  let inserted = false
  const next = tree.map((node) => {
    if (node.id !== comment.parent_id) return node
    inserted = true
    return { ...node, replies: [...node.replies, comment] }
  })
  return inserted ? next : [...tree, comment]
}

function StatRow({
  icon: Icon,
  count,
  label,
}: Readonly<{
  icon: typeof MessageCircle
  count: number
  label: string
}>) {
  return (
    <div className="flex h-11 items-center gap-2.5">
      <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
      <span className="font-mono text-[13px] font-semibold text-foreground">{count}</span>
      <span className="text-[13px] text-muted-foreground">{label}</span>
    </div>
  )
}

/** The full post detail — shared by the intercepted overlay and the
 * hard-loaded page. Owns the comment tree state, the reply targeting, and
 * the live replies/likes/saves counts mirrored into the meta column. */
export function CommunityPostDetailView({
  post,
  railFallbackPosts = [],
  layout = "overlay",
}: Readonly<{
  post: CommunityPostDetail
  railFallbackPosts?: CommunityPost[]
  /** The overlay owns the whole viewport at xl, while the hard-loaded page
   * shares xl-width space with the site sidebar. Delay the page's rail
   * layout until 2xl so deep links do not squeeze the post column. */
  layout?: "overlay" | "page"
}>) {
  const { dictionary, locale } = useI18n()
  const [comments, setComments] = useState<CommunityComment[]>(post.comments)
  const [commentCount, setCommentCount] = useState(post.comment_count)
  const [likeCount, setLikeCount] = useState(post.like_count)
  const [saveCount, setSaveCount] = useState(post.save_count)
  const [replyTarget, setReplyTarget] = useState<CommunityComment | null>(null)
  const composerRef = useRef<HTMLTextAreaElement | null>(null)

  const author = post.author
  // System posts (redemption/restock) lead with an icon tile instead of the
  // author avatar. Restocks are authorless and use the shop name; redemptions
  // keep the real user's name and badge.
  const systemKind = post.kind === "user" ? null : post.kind
  const displayName =
    post.kind === "restock"
      ? dictionary.community.shopName
      : (author?.nickname ?? dictionary.common.user)
  const created = new Date(post.creado)
  const fullTimestamp = `${new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(created)} · ${new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    minute: "2-digit",
  }).format(created)}`

  const pageLayout = layout === "page"
  const gridClasses = pageLayout
    ? "2xl:grid 2xl:grid-cols-[240px_minmax(0,640px)_240px] 2xl:items-start 2xl:gap-8 2xl:px-8 2xl:py-8 2xl:pb-8"
    : "xl:grid xl:grid-cols-[300px_minmax(0,640px)_300px] xl:items-start xl:gap-8 xl:px-8 xl:py-8 xl:pb-8"
  const compactMetaVisibility = pageLayout ? "2xl:hidden" : "xl:hidden"
  const wideMetaClasses = pageLayout
    ? "hidden 2xl:flex 2xl:flex-col 2xl:gap-5"
    : "hidden xl:flex xl:flex-col xl:gap-5"
  const centeredColumnClasses = pageLayout
    ? "xl:mx-auto xl:w-full xl:max-w-[640px] 2xl:mx-0 2xl:max-w-none"
    : ""
  const postColumnClasses = pageLayout
    ? `flex min-w-0 flex-col gap-4 ${centeredColumnClasses}`
    : "flex min-w-0 flex-col gap-4"
  const railVisibility = pageLayout ? "hidden 2xl:block" : "hidden xl:block"
  // Below xl the page uses the phone layout, whose composer is fixed to the
  // bottom and needs the large padding. From xl upward it flows inline.
  const bottomPadding = pageLayout ? "xl:pb-8" : ""

  const handleReply = (comment: CommunityComment) => {
    setReplyTarget(comment)
    composerRef.current?.focus()
  }

  const handlePosted = (comment: CommunityComment) => {
    setComments((prev) => insertComment(prev, comment))
    setCommentCount((prev) => prev + 1)
    setReplyTarget(null)
  }

  return (
    <div className={`flex flex-col gap-6 px-5 py-6 pb-28 ${bottomPadding} ${gridClasses}`}>
      {/* Meta column — a compact author row on phone, the full card with
          timestamp and stats on desktop. */}
      <div className={centeredColumnClasses}>
        <div className={`flex items-center gap-3 ${compactMetaVisibility}`}>
          {systemKind ? (
            <SystemPostIconTile kind={systemKind} />
          ) : (
            <CommunityAvatar author={author} size={40} />
          )}
          <div className="flex min-w-0 flex-col">
            <span className="flex items-center gap-1.5">
              <span className="truncate text-[14px] font-semibold text-foreground">
                {displayName}
              </span>
              <AuthorBadgeIcon badge={author?.badge ?? null} />
            </span>
            {systemKind ? (
              <span className="truncate text-[13px] text-muted-foreground">
                <SystemPostKindLabel kind={systemKind} />
              </span>
            ) : (
              author && <span className="truncate text-[13px] text-muted-foreground">@{author.nickname}</span>
            )}
          </div>
        </div>

        <div className={wideMetaClasses}>
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3.5">
              {systemKind ? (
                <SystemPostIconTile kind={systemKind} size={56} />
              ) : (
                <CommunityAvatar author={author} size={56} />
              )}
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-[15px] font-semibold text-foreground">
                  {displayName}
                </span>
                {systemKind ? (
                  <span className="truncate text-[13px] text-muted-foreground">
                    <SystemPostKindLabel kind={systemKind} />
                  </span>
                ) : (
                  author && (
                    <span className="truncate text-[13px] text-muted-foreground">@{author.nickname}</span>
                  )
                )}
              </div>
            </div>
            <AuthorBadgePill badge={author?.badge ?? null} />
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <CalendarDays className="size-3.5" aria-hidden="true" />
            <time dateTime={post.creado} suppressHydrationWarning className="font-mono text-[13px]">
              {fullTimestamp}
            </time>
          </div>

          <div className="flex flex-col divide-y divide-border border-y border-border">
            <StatRow icon={MessageCircle} count={commentCount} label={dictionary.community.replies} />
            <StatRow icon={Heart} count={likeCount} label={dictionary.community.likes} />
            <StatRow icon={Bookmark} count={saveCount} label={dictionary.community.saves} />
          </div>
        </div>
      </div>

      {/* Post column — body, media, actions, composer, comments. On phone
          the composer is fixed to the viewport bottom instead of flowing
          before the comments. */}
      <div className={postColumnClasses}>
        {post.body && <PostBody body={post.body} size="lg" />}

        {systemKind &&
          (post.product ? (
            <PostEmbedCard kind={systemKind} product={post.product} />
          ) : (
            <RewardUnavailableLine />
          ))}

        <PostMedia media={post.media} alt={dictionary.community.postImage} hero />

        {post.poll && <PostPoll postId={post.id} poll={post.poll} />}

        <div className="flex items-center gap-4 sm:gap-6">
          <span
            className="flex items-center gap-1.5 text-[14px] text-muted-foreground"
            aria-label={interpolate(dictionary.community.repliesAria, { count: commentCount })}
          >
            <MessageCircle className="size-5" aria-hidden="true" />
            {commentCount}
          </span>
          <LikeButton
            postId={post.id}
            initialLiked={post.viewer_liked}
            initialCount={post.like_count}
            size="lg"
            onChange={(_liked, count) => setLikeCount(count)}
          />
          <SaveButton
            postId={post.id}
            initialSaved={post.viewer_saved}
            initialCount={post.save_count}
            size="lg"
            onChange={(_saved, count) => setSaveCount(count)}
          />
          <ShareButton postId={post.id} size="lg" />
          <ReportMenu targetType="post" targetId={post.id} size="lg" className="ml-auto" />
        </div>

        <hr className="border-border" />

        <div className="max-xl:fixed max-xl:inset-x-0 max-xl:bottom-0 max-xl:z-20 max-xl:border-t max-xl:border-border max-xl:bg-background max-xl:px-5 max-xl:py-3">
          <CommentComposer
            postId={post.id}
            replyTarget={replyTarget}
            inputRef={composerRef}
            onCancelReply={() => setReplyTarget(null)}
            onPosted={handlePosted}
          />
        </div>

        <CommentThread comments={comments} onReply={handleReply} />
      </div>

      {/* More posts rail — desktop only. */}
      <div className={railVisibility}>
        <MorePostsRail currentPostId={post.id} fallbackPosts={railFallbackPosts} />
      </div>
    </div>
  )
}
