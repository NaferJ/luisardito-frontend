"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { X } from "lucide-react"
import { CommunityPostCard } from "@/components/community/post-card"
import { PostCardSkeleton } from "@/components/community/post-card-skeleton"
import { useFeedOrder } from "@/components/community/feed-order-provider"
import { useI18n } from "@/components/i18n/provider"
import { useLocalizedRouter } from "@/components/i18n/use-localized-router"
import {
  CommunityRequestError,
  mergeCommunityPosts,
  searchCommunityPosts,
} from "@/lib/community-client"
import { interpolate } from "@/lib/i18n/shared"
import type { CommunityPost } from "@/types/community"

type SearchStatus = "loading" | "ready" | "error"

/** Search results view that replaces the feed column while `?q=` is active.
 * The parent keys it by query, so each distinct search remounts into a
 * fresh page-1 load instead of diffing query transitions. Pagination uses
 * the same infinite-scroll sentinel machinery as the feed — the observer,
 * dedupe merge and skeletons are shared verbatim, so an extra "Load more"
 * button would add a second interaction pattern for no gain.
 *
 * 429s are an expected response here (the endpoint is rate-limited at
 * 30/min), so they surface as a quiet muted notice with a retry affordance
 * rather than the alarm-styled error state. */
export function SearchResults({ query }: Readonly<{ query: string }>) {
  const { dictionary } = useI18n()
  const router = useLocalizedRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { setPosts: setFeedOrderPosts } = useFeedOrder()
  const [posts, setPosts] = useState<CommunityPost[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [status, setStatus] = useState<SearchStatus>("loading")
  const [rateLimited, setRateLimited] = useState(false)
  const [reloadToken, setReloadToken] = useState(0)
  const [loadingMore, setLoadingMore] = useState(false)
  const [loadMoreError, setLoadMoreError] = useState<number | null>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const inFlight = useRef(false)

  // While search mode is on screen, its ordering — not the hidden feed's —
  // is what the post overlay should walk with its prev/next chevrons.
  useEffect(() => {
    setFeedOrderPosts(posts)
  }, [posts, setFeedOrderPosts])

  // Initial page load. State starts in the loading shape, so the effect
  // itself only fetches and settles asynchronously; the state reset on
  // retry lives in the retry event handler, not here.
  useEffect(() => {
    let cancelled = false
    searchCommunityPosts(query, 1)
      .then((data) => {
        if (cancelled) return
        setPosts(data.posts)
        setTotal(data.total)
        setPage(data.page)
        setPages(data.pages)
        setStatus("ready")
      })
      .catch((cause: unknown) => {
        if (cancelled) return
        setRateLimited(cause instanceof CommunityRequestError && cause.status === 429)
        setStatus("error")
      })
    return () => {
      cancelled = true
    }
  }, [query, reloadToken])

  const retryFirstPage = () => {
    setPosts([])
    setStatus("loading")
    setRateLimited(false)
    setReloadToken((token) => token + 1)
  }

  const loadMore = useCallback(async () => {
    if (inFlight.current || page >= pages) return
    inFlight.current = true
    setLoadingMore(true)
    setLoadMoreError(null)
    try {
      const data = await searchCommunityPosts(query, page + 1)
      setPosts((prev) => mergeCommunityPosts(prev, data.posts))
      setPage(data.page)
      setPages(data.pages)
    } catch (cause) {
      setLoadMoreError(cause instanceof CommunityRequestError ? cause.status : 0)
    } finally {
      inFlight.current = false
      setLoadingMore(false)
    }
  }, [query, page, pages])

  // Same infinite-scroll trigger as the feed: fetch the next page when the
  // sentinel nears the viewport.
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || status !== "ready") return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) void loadMore()
      },
      { rootMargin: "600px" },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [loadMore, status])

  const clearSearch = () => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete("q")
    const rest = params.toString()
    router.replace(rest ? `${pathname}?${rest}` : pathname)
  }

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-3 border-b border-border px-5 py-3">
        <h2 className="min-w-0 flex-1 truncate text-[15px] font-medium text-foreground">
          {interpolate(dictionary.community.searchResultsFor, { query })}
        </h2>
        {status === "ready" && (
          <span className="shrink-0 text-[13px] tabular-nums text-muted-foreground">
            {total === 1
              ? dictionary.community.searchCountOne
              : interpolate(dictionary.community.searchCountMany, { count: total })}
          </span>
        )}
        <button
          type="button"
          onClick={clearSearch}
          aria-label={dictionary.community.searchClear}
          className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      {status === "loading" && (
        <div className="divide-y divide-border">
          <PostCardSkeleton />
          <PostCardSkeleton />
          <PostCardSkeleton />
        </div>
      )}

      {status === "error" && (
        <div className="flex flex-col items-center gap-3 px-5 py-12 text-center">
          <p className="text-[15px] text-muted-foreground">
            {rateLimited ? dictionary.community.rateLimited : dictionary.community.searchError}
          </p>
          <button
            type="button"
            onClick={retryFirstPage}
            className="rounded-full bg-secondary px-4 py-1.5 text-[13px] font-medium text-foreground transition-colors hover:bg-accent"
          >
            {dictionary.community.retry}
          </button>
        </div>
      )}

      {status === "ready" && posts.length === 0 && (
        <p className="px-5 py-12 text-center text-[15px] text-muted-foreground">
          {interpolate(dictionary.community.searchEmpty, { query })}
        </p>
      )}

      {posts.length > 0 && (
        <div className="divide-y divide-border">
          {posts.map((post) => (
            <CommunityPostCard key={post.id} post={post} highlight={query} />
          ))}
        </div>
      )}

      {loadingMore && (
        <div className="divide-y divide-border">
          <PostCardSkeleton />
          <PostCardSkeleton />
        </div>
      )}

      {loadMoreError !== null && (
        <div className="flex items-center justify-center gap-3 px-5 py-4">
          <span className="text-[13px] text-muted-foreground">
            {loadMoreError === 429 ? dictionary.community.rateLimited : dictionary.community.searchError}
          </span>
          <button
            type="button"
            onClick={loadMore}
            className="text-[13px] font-medium text-gold hover:underline"
          >
            {dictionary.community.retry}
          </button>
        </div>
      )}

      {status === "ready" && loadMoreError === null && page < pages && (
        <p aria-live="polite" className="px-5 py-3 text-center text-[12px] text-muted-foreground">
          {loadingMore ? dictionary.community.loading : null}
        </p>
      )}

      <div ref={sentinelRef} aria-hidden="true" className="h-px" />
    </div>
  )
}
