/** Client-side helpers for the community feed. They hit the /shop/api
 * proxy routes (which attach the auth cookie) — never the backend
 * directly — so this module stays free of next/headers imports. */

import type {
  CommunityComment,
  CommunityFeedPage,
  CommunityMedia,
  CommunityPost,
  CommunityReport,
  CommunityReportReason,
  CommunityReportTargetType,
} from '@/types/community'

/** Mirrors the backend zod schema for post bodies (`community.schema.ts`). */
export const COMMUNITY_POST_BODY_MAX_LENGTH = 5000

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
      (data as { error?: string; message?: string }).error ??
      (data as { message?: string }).message ??
      `API error: ${response.status}`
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

/** Creates a titleless community post. Media items must already be uploaded
 * to Cloudinary; the backend rejects any non-Cloudinary URL. An optional
 * poll (2–4 distinct trimmed options, duration 1–168h) rides in the same
 * request — media and poll are mutually exclusive (enforced by the composer). */
export function createPost(
  body: string,
  media: CommunityMedia[] = [],
  poll?: { options: string[]; duration_hours: number },
): Promise<CommunityPost> {
  const payload: {
    body: string
    media?: CommunityMedia[]
    poll?: { options: string[]; duration_hours: number }
  } = { body }
  if (media.length > 0) payload.media = media
  if (poll) payload.poll = poll
  return communityFetch('posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

/** Single-post fetch (`GET posts/<id>`) — used to recover fresh poll state
 * after a 409 (already voted elsewhere / poll just expired). */
export function fetchPost(postId: number): Promise<CommunityPost> {
  return communityFetch<CommunityPost>(`posts/${postId}`)
}

/** Casts a poll vote. Votes are final (one per user); the response is the
 * full updated post DTO with poll results revealed. */
export function votePoll(postId: number, optionId: number): Promise<CommunityPost> {
  return communityFetch(`posts/${postId}/poll/vote`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ option_id: optionId }),
  })
}

export function togglePostLike(
  postId: number,
): Promise<{ liked: boolean; like_count: number }> {
  return communityFetch(`posts/${postId}/like`, { method: 'POST' })
}

/** The save toggle returns the same bare toggle shape as likes
 * (`{ saved, save_count }`) — there is no response envelope. */
export function togglePostSave(
  postId: number,
): Promise<{ saved: boolean; save_count: number }> {
  return communityFetch(`posts/${postId}/save`, { method: 'POST' })
}

export function toggleCommentLike(
  commentId: number,
): Promise<{ liked: boolean; like_count: number }> {
  return communityFetch(`comments/${commentId}/like`, { method: 'POST' })
}

/** Backend validation caps comment bodies at 2000 characters after trim —
 * enforced server-side, and its validation message is surfaced inline by
 * the composer rather than pre-validated here. */
export function createComment(
  postId: number,
  body: string,
  parentId?: number,
): Promise<CommunityComment> {
  return communityFetch(`posts/${postId}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(parentId ? { body, parent_id: parentId } : { body }),
  })
}

/** Reports a post or comment. Blank notes are omitted entirely because the
 * backend accepts either no note or a trimmed 1–500 character note. */
export function reportCommunityContent(
  targetType: CommunityReportTargetType,
  targetId: number,
  reason: CommunityReportReason,
  note?: string,
): Promise<CommunityReport> {
  const trimmed = note?.trim()
  return communityFetch(`${targetType === 'post' ? 'posts' : 'comments'}/${targetId}/report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(trimmed ? { reason, note: trimmed } : { reason }),
  })
}
