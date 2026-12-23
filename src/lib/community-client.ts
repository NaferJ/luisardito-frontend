/** Client-side helpers for the community feed. They hit the /shop/api
 * proxy routes (which attach the auth cookie) — never the backend
 * directly — so this module stays free of next/headers imports. */

import type { CommunityFeedPage } from '@/types/community'

export class CommunityRequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
    this.name = 'CommunityRequestError'
  }
}

async function communityFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/shop/api/community/${path}`, {
    cache: 'no-store',
    ...init,
  })
  const data: unknown = await response.json().catch(() => ({}))
  if (!response.ok) {
    const message =
      (data as { error?: string }).error ?? `API error: ${response.status}`
    throw new CommunityRequestError(response.status, message)
  }
  return data as T
}

export function fetchFeedPage(page: number): Promise<CommunityFeedPage> {
  return communityFetch<CommunityFeedPage>(`posts?page=${page}&limit=20&sort=new`)
}

export function fetchNewPostsCount(since: string): Promise<{ count: number }> {
  return communityFetch<{ count: number }>(
    `posts/new-count?since=${encodeURIComponent(since)}`,
  )
}

export function togglePostLike(
  postId: number,
): Promise<{ liked: boolean; like_count: number }> {
  return communityFetch(`posts/${postId}/like`, { method: 'POST' })
}
