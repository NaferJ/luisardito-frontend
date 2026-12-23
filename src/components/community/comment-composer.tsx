"use client"

import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react"
import { X } from "lucide-react"
import { useI18n } from "@/components/i18n/provider"
import { useUser } from "@/components/user-provider"
import { getKickOAuthUrl } from "@/lib/kick-auth"
import { createComment, CommunityRequestError } from "@/lib/community-client"
import { interpolate } from "@/lib/i18n/shared"
import { cn } from "@/lib/utils"
import type { CommunityComment } from "@/types/community"

function ViewerAvatar() {
  const user = useUser()
  if (!user) return null
  const displayName =
    user.nickname ?? user.kick_username ?? user.display_name ?? user.nombre ?? user.email ?? "?"
  const avatarSrc = user.kick_data?.avatar_url ?? user.avatar_url ?? user.kick_avatar ?? undefined
  if (avatarSrc) {
    // Arbitrary avatar hosts (Kick CDN etc.), same treatment as the sidebar pill.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={avatarSrc} alt="" width={36} height={36} className="size-9 shrink-0 rounded-full object-cover" />
  }
  return (
    <span
      aria-hidden="true"
      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gold-core text-[13px] font-semibold text-background"
    >
      {displayName.charAt(0).toUpperCase()}
    </span>
  )
}

/** Reply composer for the post overlay. Enter submits, Shift+Enter inserts
 * a newline; the pill submits too. Empty/whitespace input never submits,
 * over-length bodies are rejected by the backend and its validation
 * message is surfaced inline with a retry. */
export function CommentComposer({
  postId,
  replyTarget,
  inputRef,
  onCancelReply,
  onPosted,
}: Readonly<{
  postId: number
  replyTarget: CommunityComment | null
  inputRef: RefObject<HTMLTextAreaElement | null>
  onCancelReply: () => void
  onPosted: (comment: CommunityComment) => void
}>) {
  const { dictionary } = useI18n()
  const user = useUser()
  const [body, setBody] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const growRef = useRef<HTMLTextAreaElement | null>(null)

  // Auto-grow the textarea with its content, capped so long drafts scroll
  // inside the box instead of pushing the thread around.
  useEffect(() => {
    const textarea = growRef.current
    if (!textarea) return
    textarea.style.height = "0px"
    textarea.style.height = `${Math.min(textarea.scrollHeight, 140)}px`
  }, [body])

  if (!user) {
    return (
      <button
        type="button"
        onClick={() => window.location.replace(getKickOAuthUrl())}
        className="w-full rounded-xl bg-secondary px-4 py-3 text-left text-[14px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      >
        {dictionary.community.loginToReply}
      </button>
    )
  }

  const submit = async () => {
    const trimmed = body.trim()
    if (pending || trimmed.length === 0) return
    setPending(true)
    setError(null)
    try {
      const comment = await createComment(postId, trimmed, replyTarget?.id)
      setBody("")
      onPosted(comment)
    } catch (cause) {
      if (cause instanceof CommunityRequestError && cause.status === 401) {
        window.location.replace(getKickOAuthUrl())
        return
      }
      // Backend validation messages (e.g. the 2000-character cap) are
      // shown as-is; anything else falls back to the generic copy.
      setError(
        cause instanceof CommunityRequestError && cause.status === 400
          ? cause.message
          : dictionary.community.commentError,
      )
    } finally {
      setPending(false)
    }
  }

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      void submit()
    }
  }

  const canSubmit = body.trim().length > 0 && !pending

  return (
    <div className="flex flex-col gap-2">
      {replyTarget && (
        <div className="flex items-center justify-between gap-2 text-[12px] text-muted-foreground">
          <span className="min-w-0 truncate">
            {interpolate(dictionary.community.replyingTo, {
              name: replyTarget.author?.nickname ?? dictionary.common.user,
            })}
          </span>
          <button
            type="button"
            onClick={onCancelReply}
            aria-label={dictionary.community.cancelReply}
            className="flex size-5 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-secondary hover:text-foreground"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="flex items-start gap-3">
        <ViewerAvatar />
        <textarea
          ref={(node) => {
            growRef.current = node
            inputRef.current = node
          }}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          onKeyDown={onKeyDown}
          rows={1}
          placeholder={dictionary.community.composerPlaceholder}
          disabled={pending}
          className="min-h-[40px] flex-1 resize-none rounded-xl bg-secondary px-3.5 py-2.5 text-[14px] leading-snug text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-gold disabled:opacity-60"
        />
        <button
          type="button"
          onClick={() => void submit()}
          disabled={!canSubmit}
          className={cn(
            "h-9 shrink-0 rounded-full bg-foreground px-4 text-[13px] font-medium text-background transition-[opacity,transform] duration-150 active:scale-95 disabled:pointer-events-none disabled:opacity-40",
            canSubmit && "hover:opacity-85",
          )}
        >
          {dictionary.community.reply}
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 pl-12 text-[12px]">
          <span role="alert" className="text-muted-foreground">
            {error}
          </span>
          <button
            type="button"
            onClick={() => void submit()}
            disabled={pending}
            className="font-medium text-gold hover:underline disabled:opacity-60"
          >
            {dictionary.community.retry}
          </button>
        </div>
      )}
    </div>
  )
}
