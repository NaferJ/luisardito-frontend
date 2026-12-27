"use client"

import { useState } from "react"
import { Bookmark } from "lucide-react"
import { useI18n } from "@/components/i18n/provider"
import { useUser } from "@/components/user-provider"
import { getKickOAuthUrl } from "@/lib/kick-auth"
import { CommunityRequestError, togglePostSave } from "@/lib/community-client"
import { cn } from "@/lib/utils"

/** Optimistic save toggle for a community post. It mirrors the like
 * button's auth, rate-limit and rollback behavior; `onChange` lets the
 * overlay statistics column mirror the live count. */
export function SaveButton({
  postId,
  initialSaved,
  initialCount,
  size = "sm",
  onChange,
}: Readonly<{
  postId: number
  initialSaved: boolean
  initialCount: number
  size?: "sm" | "lg"
  onChange?: (saved: boolean, count: number) => void
}>) {
  const { dictionary } = useI18n()
  const user = useUser()
  const [saved, setSaved] = useState(initialSaved)
  const [count, setCount] = useState(initialCount)
  const [pending, setPending] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const apply = (nextSaved: boolean, nextCount: number) => {
    setSaved(nextSaved)
    setCount(nextCount)
    onChange?.(nextSaved, nextCount)
  }

  const handleClick = async () => {
    if (pending) return
    if (!user) {
      window.location.replace(getKickOAuthUrl())
      return
    }

    const prevSaved = saved
    const prevCount = count
    apply(!prevSaved, prevSaved ? prevCount - 1 : prevCount + 1)
    setPending(true)
    setNotice(null)

    try {
      const result = await togglePostSave(postId)
      apply(result.saved, result.save_count)
    } catch (error) {
      apply(prevSaved, prevCount)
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
        aria-pressed={saved}
        aria-label={saved ? dictionary.community.unsavePost : dictionary.community.savePost}
        className={cn(
          "flex items-center gap-1.5 transition-colors disabled:opacity-60",
          large ? "text-[14px]" : "text-[12px]",
          saved ? "text-gold" : "text-muted-foreground hover:text-foreground",
        )}
      >
        <Bookmark className={cn(large ? "size-5" : "size-4", saved && "fill-current")} aria-hidden="true" />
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
