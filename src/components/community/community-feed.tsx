"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { CommunityPostCard } from "@/components/community/post-card"
import { PostComposer } from "@/components/community/post-composer"
import { useFeedOrder } from "@/components/community/feed-order-provider"
import { useI18n } from "@/components/i18n/provider"
import { fetchFeedPage, fetchNewPostsCount } from "@/lib/community-client"
import { interpolate } from "@/lib/i18n/shared"
import type { CommunityFeedPage, CommunityPost } from "@/types/community"

const NEW_POSTS_POLL_MS = 60_000

/** Baseline for the new-posts poll: the newest creado among the page-1
 * posts that are not pinned (pinned rows would keep `since` stale).
 * Falls back to the page-load time when the feed is empty. */
function newestNonPinned(page: CommunityFeedPage | null): string {
  const newest = page?.posts
    .filter((post) => !post.pinned)
    .reduce<string | null>(
      (max, post) => (max === null || post.creado > max ? post.creado : max),
      null,
    )
  return newest ?? new Date().toISOString()
}

function mergePosts(existing: CommunityPost[], incoming: CommunityPost[]): CommunityPost[] {
  const seen = new Set(existing.map((post) => post.id))
  return [...existing, ...incoming.filter((post) => !seen.has(post.id))]
}

function PostCardSkeleton() {
  return (
    <div aria-hidden="true" className="flex animate-pulse gap-3 px-5 py-4">
      <div className="size-10 shrink-0 rounded-full bg-secondary" />
      <div className="flex flex-1 flex-col gap-2.5">
        <div className="h-3.5 w-1/3 rounded-full bg-secondary" />
        <div className="h-3.5 w-full rounded-full bg-secondary" />
        <div className="h-3.5 w-2/3 rounded-full bg-secondary" />
      </div>
    </div>
  )
}

export function CommunityFeed({
  initialData,
  initialError,
}: Readonly<{
  initialData: CommunityFeedPage | null
  initialError: boolean
}>) {
  const { dictionary } = useI18n()
  const { setPosts: setFeedOrderPosts } = useFeedOrder()
  const [posts, setPosts] = useState<CommunityPost[]>(initialData?.posts ?? [])
  const [page, setPage] = useState(initialData?.page ?? 1)
  const [pages, setPages] = useState(initialData?.pages ?? 1)
  const [loadingMore, setLoadingMore] = useState(false)
  const [loadMoreError, setLoadMoreError] = useState(false)
  const [initialLoadError, setInitialLoadError] = useState(initialError || initialData === null)
  const [refreshing, setRefreshing] = useState(false)
  const [newCount, setNewCount] = useState(0)
  const [since, setSince] = useState(() => newestNonPinned(initialData))
  const sinceRef = useRef(since)
  const topRef = useRef<HTMLDivElement>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const inFlight = useRef(false)

  // Keep the baseline in a ref as well as state so an in-flight poll can be
  // rejected synchronously when the composer moves the baseline forward —
  // even if React has not committed that state update yet.
  const setSinceBaseline = useCallback((next: string) => {
    if (next === sinceRef.current) return
    sinceRef.current = next
    setSince(next)
  }, [])

  // Publish the loaded ordering so the post overlay can walk it with its
  // prev/next chevrons and fill the more-posts rail without refetching.
  useEffect(() => {
    setFeedOrderPosts(posts)
  }, [posts, setFeedOrderPosts])

  const applyFirstPage = useCallback((data: CommunityFeedPage) => {
    setPosts(data.posts)
    setPage(data.page)
    setPages(data.pages)
    setSinceBaseline(newestNonPinned(data))
    setNewCount(0)
    setInitialLoadError(false)
    setLoadMoreError(false)
  }, [setSinceBaseline])

  // The backend orders pinned posts first, but a freshly created post is never
  // pinned. Prepending it is intentionally optimistic for the moment it was
  // written; a refetch restores the exact pinned-first ordering. Moving the
  // baseline to the post's own creation time keeps the new-posts count strict
  // (`creado > since`), and clearing the count covers a poll that raced the
  // creation response, so the author never gets a pill about their own post.
  const handlePostCreated = useCallback((post: CommunityPost) => {
    setPosts((current) =>
      current.some((candidate) => candidate.id === post.id) ? current : [post, ...current],
    )
    setNewCount(0)
    const nextSince =
      Date.parse(post.creado) >= Date.parse(sinceRef.current) ? post.creado : sinceRef.current
    setSinceBaseline(nextSince)
  }, [setSinceBaseline])

  const retryInitial = useCallback(async () => {
    setRefreshing(true)
    try {
      applyFirstPage(await fetchFeedPage(1))
    } catch {
      setInitialLoadError(true)
    } finally {
      setRefreshing(false)
    }
  }, [applyFirstPage])

  const loadMore = useCallback(async () => {
    if (inFlight.current || page >= pages) return
    inFlight.current = true
    setLoadingMore(true)
    setLoadMoreError(false)
    try {
      const data = await fetchFeedPage(page + 1)
      setPosts((prev) => mergePosts(prev, data.posts))
      setPage(data.page)
      setPages(data.pages)
    } catch {
      setLoadMoreError(true)
    } finally {
      inFlight.current = false
      setLoadingMore(false)
    }
  }, [page, pages])

  // Infinite scroll: fetch the next page when the sentinel nears the
  // viewport. Offset pagination can shift as new posts arrive, so
  // appends are deduped by post id.
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || initialLoadError) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) void loadMore()
      },
      { rootMargin: "600px" },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [loadMore, initialLoadError])

  // Poll for new posts only while the tab is visible. Responses from an old
  // baseline are ignored: a just-posted composer success moves `since`, and a
  // slower in-flight poll must not reintroduce that own post as "new".
  useEffect(() => {
    let active = true
    const id = setInterval(() => {
      if (document.visibilityState !== "visible") return
      fetchNewPostsCount(since)
        .then(({ count }) => {
          if (active && sinceRef.current === since) setNewCount(count)
        })
        .catch(() => undefined)
    }, NEW_POSTS_POLL_MS)
    return () => {
      active = false
      clearInterval(id)
    }
  }, [since])

  const showNewPosts = async () => {
    if (refreshing) return
    setRefreshing(true)
    try {
      applyFirstPage(await fetchFeedPage(1))
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    } catch {
      // Keep the pill so the user can retry.
    } finally {
      setRefreshing(false)
    }
  }

  if (initialLoadError) {
    return (
      <div className="flex flex-col items-center gap-3 px-5 py-12 text-center">
        <p className="text-[15px] text-muted-foreground">{dictionary.community.error}</p>
        <button
          type="button"
          onClick={retryInitial}
          disabled={refreshing}
          className="rounded-full bg-secondary px-4 py-1.5 text-[13px] font-medium text-foreground transition-colors hover:bg-accent disabled:opacity-50"
        >
          {dictionary.community.retry}
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      <div ref={topRef} className="scroll-mt-4" />

      <div className="border-b border-border">
        <PostComposer onPosted={handlePostCreated} />
      </div>

      {newCount > 0 && (
        <div className="flex justify-center py-2">
          <button
            type="button"
            onClick={showNewPosts}
            disabled={refreshing}
            className="rounded-full bg-secondary px-4 py-1.5 text-[13px] font-medium text-foreground shadow-sm transition-colors hover:bg-accent disabled:opacity-60"
          >
            {newCount === 1
              ? dictionary.community.newPostsOne
              : interpolate(dictionary.community.newPostsMany, { count: newCount })}
          </button>
        </div>
      )}

      {posts.length === 0 ? (
        <p className="px-5 py-12 text-center text-[15px] text-muted-foreground">
          {dictionary.community.empty}
        </p>
      ) : (
        <div className="divide-y divide-border">
          {posts.map((post) => (
            <CommunityPostCard key={post.id} post={post} />
          ))}
        </div>
      )}

      {loadingMore && (
        <div className="divide-y divide-border">
          <PostCardSkeleton />
          <PostCardSkeleton />
        </div>
      )}

      {loadMoreError && (
        <div className="flex items-center justify-center gap-3 px-5 py-4">
          <span className="text-[13px] text-muted-foreground">{dictionary.community.error}</span>
          <button
            type="button"
            onClick={loadMore}
            className="text-[13px] font-medium text-gold hover:underline"
          >
            {dictionary.community.retry}
          </button>
        </div>
      )}

      {!loadMoreError && page < pages && (
        <p aria-live="polite" className="px-5 py-3 text-center text-[12px] text-muted-foreground">
          {loadingMore ? dictionary.community.loading : null}
        </p>
      )}

      <div ref={sentinelRef} aria-hidden="true" className="h-px" />
    </div>
  )
}
