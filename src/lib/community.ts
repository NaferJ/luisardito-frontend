import 'server-only'

import { cache } from 'react'
import { apiFetch } from '@/lib/api'
import type { CommunityFeedPage, CommunityPostDetail } from '@/types/community'

const PAGE_SIZE = 20

/** Server-side feed fetch: attaches the auth cookie via apiFetch so the
 * backend can fill viewer_liked for logged-in users. */
export function getCommunityFeed(
  options: { page?: number; limit?: number } = {},
): Promise<CommunityFeedPage> {
  const page = options.page ?? 1
  const limit = options.limit ?? PAGE_SIZE
  return apiFetch<CommunityFeedPage>(
    `/api/community/posts?sort=new&page=${page}&limit=${limit}`,
  )
}

/** Server-side post detail fetch: the comment tree comes embedded in the
 * response. Throws ApiError (404) for missing or hidden posts. Memoized
 * per request so generateMetadata and the page share one backend hit. */
export const getCommunityPost = cache(
  (id: number): Promise<CommunityPostDetail> =>
    apiFetch<CommunityPostDetail>(`/api/community/posts/${id}`),
)
