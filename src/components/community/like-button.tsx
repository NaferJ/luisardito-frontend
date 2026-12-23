"use client"

import { useState } from "react"
import { Heart } from "lucide-react"
import { useI18n } from "@/components/i18n/provider"
import { useUser } from "@/components/user-provider"
import { getKickOAuthUrl } from "@/lib/kick-auth"
import { CommunityRequestError, togglePostLike } from "@/lib/community-client"
import { cn } from "@/lib/utils"

/** Optimistic like toggle for a community post. Guests (and expired
 * sessions answered with 401) are sent through the same Kick OAuth
 * redirect as the sidebar login. `size="lg"` is the overlay actions-row
 * variant; `onChange` mirrors every state transition so surrounding
 * chrome (the overlay stats column) can stay in sync. */
export function LikeButton({
  postId,
  initialLiked,
  initialCount,
  size = "sm",
  onChange,
}: Readonly<{
  postId: number
  initialLiked: boolean
  initialCount: number
  size?: "sm" | "lg"
  onChange?: (liked: boolean, count: number) => void
}>) {
  const { dictionary } = useI18n()
  const user = useUser()
  const [liked, setLiked] = useState(initialLiked)
  const [count, setCount] = useState(initialCount)
  const [pending, setPending] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const apply = (nextLiked: boolean, nextCount: number) => {
    setLiked(nextLiked)
    setCount(nextCount)
    onChange?.(nextLiked, nextCount)
  }

  const handleClick = async () => {
    if (pending) return
    if (!user) {
      window.location.replace(getKickOAuthUrl())
      return
    }

    const prevLiked = liked
    const prevCount = count
    apply(!prevLiked, prevLiked ? prevCount - 1 : prevCount + 1)
    setPending(true)
    setNotice(null)

    try {
      const result = await togglePostLike(postId)
      apply(result.liked, result.like_count)
    } catch (error) {
      apply(prevLiked, prevCount)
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

  const large = size === "lg"

  return (
    <span className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        aria-pressed={liked}
        aria-label={liked ? dictionary.community.unlike : dictionary.community.like}
        className={cn(
          "flex items-center gap-1.5 transition-colors disabled:opacity-60",
          large ? "text-[14px]" : "text-[12px]",
          liked ? "text-gold" : "text-muted-foreground hover:text-foreground",
        )}
      >
        <Heart className={cn(large ? "size-5" : "size-4", liked && "fill-current")} aria-hidden="true" />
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
