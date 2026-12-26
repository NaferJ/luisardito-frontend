import 'server-only'

import { apiFetch } from '@/lib/api'

export interface BroadcasterStream {
  is_live: boolean
  title: string | null
  category: string | null
  language: string | null
}

export interface BroadcasterInfo {
  username: string
  channel_url: string
  stream: BroadcasterStream | null
}

interface BroadcasterInfoResponse {
  success: boolean
  data: BroadcasterInfo
}

/** Public broadcaster/channel info — used by the community right rail's
 * live banner. There is no viewer count in this payload. */
export async function getBroadcasterInfo(): Promise<BroadcasterInfo> {
  const response = await apiFetch<BroadcasterInfoResponse>('/api/broadcaster/info', {
    skipAuth: true,
  })
  return response.data
}
