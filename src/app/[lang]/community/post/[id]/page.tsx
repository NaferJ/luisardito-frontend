import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SiteShell } from "@/components/site-shell"
import { CommunityPostDetailView } from "@/components/community/post-detail"
import { ApiError } from "@/lib/api"
import { getCommunityFeed, getCommunityPost } from "@/lib/community"
import { dictionaries, getDictionary, hasLocale, type Locale } from "@/lib/i18n"
import type { CommunityPostDetail } from "@/types/community"

type Params = { params: Promise<{ lang: string; id: string }> }

function parsePostId(id: string): number {
  const postId = Number(id)
  if (!Number.isInteger(postId) || postId <= 0) notFound()
  return postId
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { lang, id } = await params
  if (!hasLocale(lang)) notFound()
  const locale: Locale = lang
  const postId = Number(id)
  let title = dictionaries[locale].community.title
  let description = dictionaries[locale].community.description
  if (Number.isInteger(postId) && postId > 0) {
    const post = await getCommunityPost(postId).catch(() => null)
    if (post) {
      const excerpt = post.body.length > 80 ? `${post.body.slice(0, 80)}…` : post.body
      title = post.title ?? excerpt
      description = excerpt
    }
  }
  return { title: `${title} — Luisardito`, description }
}

/** The shareable full-page version of a post — what hard refreshes and
 * deep links render (soft navigations from the feed are intercepted into
 * the overlay instead). The more-posts rail falls back to a server-side
 * page-1 feed fetch because the feed-order context is empty here. */
export default async function CommunityPostPage({ params }: Params) {
  const { id } = await params
  const postId = parsePostId(id)
  const dictionary = await getDictionary()

  // The rail fallback fetch is best-effort and runs alongside the post
  // fetch — a feed failure must never take the post page down.
  const feedPromise = getCommunityFeed({ page: 1, limit: 20 }).catch(() => null)

  let post: CommunityPostDetail
  try {
    post = await getCommunityPost(postId)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound()
    throw error
  }

  const feed = await feedPromise

  return (
    <SiteShell>
      <div className="flex flex-col gap-4">
        <h1 className="sr-only">{dictionary.community.title}</h1>
        <CommunityPostDetailView post={post} railFallbackPosts={feed?.posts ?? []} layout="page" />
      </div>
    </SiteShell>
  )
}
