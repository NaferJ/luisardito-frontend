"use client"

import { Pin } from "lucide-react"
import { useI18n } from "@/components/i18n/provider"
import { CommunityAvatar, AuthorBadgeIcon } from "@/components/community/community-author"
import { CommentLikeButton } from "@/components/community/comment-like-button"
import { ReportMenu } from "@/components/community/report-menu"
import { formatRelativeTime } from "@/lib/relative-time"
import type { RelativeTimeLabels } from "@/lib/relative-time"
import type { CommunityComment } from "@/types/community"

/** Deeper nesting never occurs in practice — the backend threads replies
 * onto their top-level ancestor — but if a nested reply ever shows up it
 * is flattened into the same indentation level instead of drifting right. */
function flattenReplies(comment: CommunityComment): CommunityComment[] {
  const flat: CommunityComment[] = []
  for (const reply of comment.replies) {
    flat.push(reply)
    flat.push(...flattenReplies(reply))
  }
  return flat
}

function CommentRow({
  comment,
  timeLabels,
  onReply,
}: Readonly<{
  comment: CommunityComment
  timeLabels: RelativeTimeLabels
  onReply: (comment: CommunityComment) => void
}>) {
  const { dictionary, locale } = useI18n()

  // Hidden comments only survive in the tree as placeholders for their
  // visible replies — no author, no actions, just the notice line.
  if (comment.body === null || comment.status === "hidden") {
    return (
      <p className="py-3 pl-[52px] text-[13px] text-muted-foreground italic">
        {dictionary.community.hiddenComment}
      </p>
    )
  }

  return (
    <div className="flex gap-3 py-3">
      <CommunityAvatar author={comment.author} size={36} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-[13px] font-semibold text-foreground">
            {comment.author?.nickname ?? dictionary.common.user}
          </span>
          <AuthorBadgeIcon badge={comment.author?.badge ?? null} />
          {comment.pinned && <Pin className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />}
          <span className="shrink-0 text-[12px] text-muted-foreground">
            <time dateTime={comment.creado} suppressHydrationWarning>
              {formatRelativeTime(comment.creado, locale, timeLabels)}
            </time>
          </span>
        </div>
        <p className="whitespace-pre-wrap text-[14px] leading-relaxed text-foreground [overflow-wrap:anywhere]">
          {comment.body}
        </p>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onReply(comment)}
            className="text-[12px] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            {dictionary.community.reply}
          </button>
          <CommentLikeButton
            commentId={comment.id}
            initialLiked={comment.viewer_liked}
            initialCount={comment.like_count}
          />
          <ReportMenu targetType="comment" targetId={comment.id} size="xs" />
        </div>
      </div>
    </div>
  )
}

/** The comment thread: pinned-first root order as delivered by the backend,
 * one indented reply level with a thread line. Stateless — insertion and
 * reply targeting are owned by the post detail above it. */
export function CommentThread({
  comments,
  onReply,
}: Readonly<{
  comments: CommunityComment[]
  onReply: (comment: CommunityComment) => void
}>) {
  const { dictionary } = useI18n()
  const timeLabels = {
    now: dictionary.community.timeNow,
    minutes: dictionary.community.timeMinutes,
    hours: dictionary.community.timeHours,
    days: dictionary.community.timeDays,
  }

  return (
    <section className="flex flex-col">
      <h2 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {dictionary.community.replies}
      </h2>

      {comments.length === 0 ? (
        <p className="py-6 text-[14px] text-muted-foreground">{dictionary.community.emptyReplies}</p>
      ) : (
        <div className="mt-1 divide-y divide-border">
          {comments.map((comment) => {
            const replies = flattenReplies(comment)
            return (
              <div key={comment.id}>
                <CommentRow comment={comment} timeLabels={timeLabels} onReply={onReply} />
                {replies.length > 0 && (
                  // 18px (avatar center) + 2px line + 26px padding = the
                  // 46px reply indent, with the line connecting parent
                  // to children along the full thread height.
                  <div className="ml-[18px] border-l-2 border-border pl-[26px]">
                    {replies.map((reply) => (
                      <CommentRow key={reply.id} comment={reply} timeLabels={timeLabels} onReply={onReply} />
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
