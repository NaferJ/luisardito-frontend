import 'server-only'

import { apiFetch } from '@/lib/api'
import type { CommunityFeedPage } from '@/types/community'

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
