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
 *   GET  posts/search          -> GET /api/community/posts/search
 *   GET  posts/<id>            -> GET /api/community/posts/<id>
 *   POST posts                 -> POST /api/community/posts
 *   POST posts/<id>/like       -> POST /api/community/posts/<id>/like
 *   POST posts/<id>/save       -> POST /api/community/posts/<id>/save
 *   POST posts/<id>/report     -> POST /api/community/posts/<id>/report
 *   POST posts/<id>/comments   -> POST /api/community/posts/<id>/comments
 *   POST posts/<id>/poll/vote  -> POST /api/community/posts/<id>/poll/vote
 *   POST comments/<id>/like    -> POST /api/community/comments/<id>/like
 *   POST comments/<id>/report  -> POST /api/community/comments/<id>/report
 *
 * There is no GET posts/<id>/comments passthrough on purpose: the backend
 * embeds the comment tree in the post detail response.
 */

type Context = { params: Promise<{ path: string[] }> }

const GET_PATHS = new Set(['posts', 'posts/new-count', 'posts/search'])
const GET_POST_DETAIL_PATH = /^posts\/\d+$/
const POST_WRITE_PATHS = [
  /^posts\/\d+\/like$/,
  /^posts\/\d+\/save$/,
  /^posts\/\d+\/report$/,
  /^posts\/\d+\/comments$/,
  /^posts\/\d+\/poll\/vote$/,
  /^comments\/\d+\/like$/,
  /^comments\/\d+\/report$/,
]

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
  if (!GET_PATHS.has(joined) && !GET_POST_DETAIL_PATH.test(joined)) {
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

export async function POST(request: Request, context: Context): Promise<Response> {
  const { path } = await context.params
  const joined = path.join('/')
  if (joined !== 'posts' && !POST_WRITE_PATHS.some((pattern) => pattern.test(joined))) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const token = await getAuthToken()
  if (!token) {
    return NextResponse.json(
      { error: 'You must be logged in to write to the community.' },
      { status: 401 },
    )
  }

  // Post/comment creation, poll votes and reports need the JSON body
  // forwarded; the like/save toggles have no body, so an empty read is fine.
  const bodyText = await request.text()
  const headers: Record<string, string> = { Authorization: `Bearer ${token}` }
  if (bodyText.length > 0) headers['Content-Type'] = 'application/json'

  const response = await fetch(upstreamUrl(joined, ''), {
    method: 'POST',
    headers,
    body: bodyText.length > 0 ? bodyText : undefined,
    cache: 'no-store',
  })
  return passthrough(response)
}
