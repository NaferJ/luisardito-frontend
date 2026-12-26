"use client"

import { useEffect, useState } from "react"
import { Check, Loader2 } from "lucide-react"
import { useI18n } from "@/components/i18n/provider"
import { useUser } from "@/components/user-provider"
import { getKickOAuthUrl } from "@/lib/kick-auth"
import { CommunityRequestError, fetchPost, votePoll } from "@/lib/community-client"
import { formatTimeLeft } from "@/lib/relative-time"
import { interpolate } from "@/lib/i18n/shared"
import { cn } from "@/lib/utils"
import type { CommunityPoll } from "@/types/community"

/** Poll block for a community post. Results stay hidden until the viewer
 * votes or the poll expires (server-enforced: `votes`/`total_votes` come
 * back null while unrevealed). The component owns its own copy of the poll
 * — feed and overlay fetch independently, so a vote in one view does not
 * update the other until refetch. */
export function PostPoll({
  postId,
  poll: initialPoll,
}: Readonly<{ postId: number; poll: CommunityPoll }>) {
  const { dictionary } = useI18n()
  const user = useUser()
  const [poll, setPoll] = useState(initialPoll)
  const [pendingOptionId, setPendingOptionId] = useState<number | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  // Bars render at width 0 first so the reveal animates the fill in.
  const [barsIn, setBarsIn] = useState(false)

  const revealed = poll.expired || poll.viewer_vote !== null
  const timeLabels = {
    days: dictionary.community.pollLeftDays,
    hours: dictionary.community.pollLeftHours,
    minutes: dictionary.community.pollLeftMinutes,
    lessThanMinute: dictionary.community.pollLeftLessThanMinute,
  }

  useEffect(() => {
    if (!revealed) return
    const frame = requestAnimationFrame(() => setBarsIn(true))
    return () => cancelAnimationFrame(frame)
  }, [revealed])

  const handleVote = async (optionId: number) => {
    if (revealed || pendingOptionId !== null) return
    if (!user) {
      window.location.replace(getKickOAuthUrl())
      return
    }

    setPendingOptionId(optionId)
    setNotice(null)
    setError(null)
    try {
      const updated = await votePoll(postId, optionId)
      if (updated.poll) setPoll(updated.poll)
    } catch (err) {
      if (err instanceof CommunityRequestError && err.status === 401) {
        window.location.replace(getKickOAuthUrl())
        return
      }
      if (err instanceof CommunityRequestError && err.status === 409) {
        // Already voted (e.g. another tab) or the poll just expired — the
        // fresh post carries the revealed poll either way.
        try {
          const fresh = await fetchPost(postId)
          if (fresh.poll) setPoll(fresh.poll)
        } catch {
          setError(dictionary.community.pollError)
        }
        return
      }
      if (err instanceof CommunityRequestError && err.status === 429) {
        setNotice(dictionary.community.rateLimited)
        setTimeout(() => setNotice(null), 4000)
        return
      }
      setError(dictionary.community.pollError)
    } finally {
      setPendingOptionId(null)
    }
  }

  const timeLeft = formatTimeLeft(poll.ends_at, timeLabels)
  const total = poll.total_votes ?? 0
  const maxVotes = Math.max(0, ...poll.options.map((option) => option.votes ?? 0))
  const votesText =
    total === 1
      ? dictionary.community.pollVotesOne
      : interpolate(dictionary.community.pollVotesMany, { n: total })

  return (
    <div className="flex flex-col gap-2.5">
      {revealed ? (
        <div role="list" className="flex flex-col gap-1.5">
          {poll.options.map((option) => {
            const votes = option.votes ?? 0
            const pct = total > 0 ? Math.round((votes / total) * 100) : 0
            const leading = maxVotes > 0 && votes === maxVotes
            const mine = poll.viewer_vote === option.id
            return (
              <div
                key={option.id}
                role="listitem"
                aria-label={interpolate(
                  mine ? dictionary.community.pollOptionVotedAria : dictionary.community.pollOptionAria,
                  { label: option.label, pct },
                )}
                className="relative flex h-10 items-center overflow-hidden rounded-lg"
              >
                <div
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-y-0 left-0 transition-[width] duration-500 motion-reduce:transition-none",
                    leading ? "bg-gold/25" : "bg-secondary",
                  )}
                  style={{ width: barsIn ? `${pct}%` : "0%" }}
                />
                <span className="relative flex min-w-0 items-center gap-1.5 px-3.5">
                  <span className={cn("truncate text-[14px] text-foreground", leading && "font-semibold")}>
                    {option.label}
                  </span>
                  {mine && <Check className="size-3.5 shrink-0 text-gold" aria-hidden="true" />}
                </span>
                <span className="relative ml-auto px-3.5 text-[13px] tabular-nums text-muted-foreground">
                  {pct}%
                </span>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col gap-1.5">
          {poll.options.map((option) => (
            <button
              key={option.id}
              type="button"
              disabled={pendingOptionId !== null}
              onClick={() => void handleVote(option.id)}
              className="flex h-10 items-center justify-between gap-2 rounded-lg border border-border px-3.5 text-left text-[14px] text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold disabled:opacity-70"
            >
              <span className="truncate">{option.label}</span>
              {pendingOptionId === option.id && (
                <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground" aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-1.5 text-[12px] text-muted-foreground">
        {revealed ? (
          <span suppressHydrationWarning>
            {votesText} · {poll.expired ? dictionary.community.pollFinalResults : timeLeft}
          </span>
        ) : (
          <span suppressHydrationWarning>
            {timeLeft} · {dictionary.community.pollVoteToSeeResults}
          </span>
        )}
        {notice && (
          <span role="status" className="text-muted-foreground">
            · {notice}
          </span>
        )}
        {error && (
          <span role="alert" className="text-muted-foreground">
            · {error}
          </span>
        )}
      </div>
    </div>
  )
}
