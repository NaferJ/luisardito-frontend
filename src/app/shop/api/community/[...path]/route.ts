import { NextResponse } from 'next/server'
import { API_BASE_URL } from '@/lib/api'
import { getAuthToken } from '@/lib/cookies'

/**
 * Auth proxy for the community API. The browser calls this route so the
 * httpOnly auth cookie is forwarded server-side as a Bearer token.
 *
 * Strict allowlist of proxied paths — anything else is a 404:
 *   GET  posts                 -> GET /api/community/posts
 *   GET  posts/new-count       -> GET /api/community/posts/new-count
 *   POST posts/<id>/like       -> POST /api/community/posts/<id>/like
 */

type Context = { params: Promise<{ path: string[] }> }

const GET_PATHS = new Set(['posts', 'posts/new-count'])
const POST_LIKE_PATH = /^posts\/\d+\/like$/

function upstreamUrl(joined: string, search: string): string {
  return `${API_BASE_URL}/api/community/${joined}${search}`
}

async function passthrough(response: globalThis.Response): Promise<Response> {
  const data = await response.json().catch(() => ({}))
  return NextResponse.json(data, { status: response.status })
}

export async function GET(request: Request, context: Context): Promise<Response> {
  const { path } = await context.params
  const joined = path.join('/')
  if (!GET_PATHS.has(joined)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  // Guests can read the feed; the token is only attached when present.
  const token = await getAuthToken()
  const { search } = new URL(request.url)
  const response = await fetch(upstreamUrl(joined, search), {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    cache: 'no-store',
  })
  return passthrough(response)
}

export async function POST(_request: Request, context: Context): Promise<Response> {
  const { path } = await context.params
  const joined = path.join('/')
  if (!POST_LIKE_PATH.test(joined)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const token = await getAuthToken()
  if (!token) {
    return NextResponse.json(
      { error: 'You must be logged in to like a post.' },
      { status: 401 },
    )
  }

  const response = await fetch(upstreamUrl(joined, ''), {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  })
  return passthrough(response)
}
