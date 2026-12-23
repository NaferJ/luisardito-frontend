"use client"

import { useState } from "react"
import { Heart } from "lucide-react"
import { useI18n } from "@/components/i18n/provider"
import { useUser } from "@/components/user-provider"
import { getKickOAuthUrl } from "@/lib/kick-auth"
import { CommunityRequestError, toggleCommentLike } from "@/lib/community-client"
import { cn } from "@/lib/utils"

/** Optimistic like toggle for a comment — same pattern as the post
 * LikeButton, smaller. Guests are sent through the Kick OAuth redirect. */
export function CommentLikeButton({
  commentId,
  initialLiked,
  initialCount,
}: Readonly<{
  commentId: number
  initialLiked: boolean
  initialCount: number
}>) {
  const { dictionary } = useI18n()
  const user = useUser()
  const [liked, setLiked] = useState(initialLiked)
  const [count, setCount] = useState(initialCount)
  const [pending, setPending] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const handleClick = async () => {
    if (pending) return
    if (!user) {
      window.location.replace(getKickOAuthUrl())
      return
    }

    const prevLiked = liked
    const prevCount = count
    setLiked(!prevLiked)
    setCount(prevLiked ? prevCount - 1 : prevCount + 1)
    setPending(true)
    setNotice(null)

    try {
      const result = await toggleCommentLike(commentId)
      setLiked(result.liked)
      setCount(result.like_count)
    } catch (error) {
      setLiked(prevLiked)
      setCount(prevCount)
      if (error instanceof CommunityRequestError && error.status === 401) {
        window.location.replace(getKickOAuthUrl())
        return
      }
      if (error instanceof CommunityRequestError && error.status === 429) {
        setNotice(dictionary.community.rateLimited)
        setTimeout(() => setNotice(null), 4000)
      }
    } finally {
      setPending(false)
    }
  }

  return (
    <span className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        aria-pressed={liked}
        aria-label={liked ? dictionary.community.unlikeReply : dictionary.community.likeReply}
        className={cn(
          "flex items-center gap-1 text-[12px] font-medium transition-colors disabled:opacity-60",
          liked ? "text-gold" : "text-muted-foreground hover:text-foreground",
        )}
      >
        <Heart className={cn("size-3.5", liked && "fill-current")} aria-hidden="true" />
        <span aria-hidden="true">{count}</span>
      </button>
      {notice && (
        <span role="status" className="text-[12px] text-muted-foreground">
          {notice}
        </span>
      )}
    </span>
  )
}
