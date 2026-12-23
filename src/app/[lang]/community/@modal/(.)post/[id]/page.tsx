import { PostOverlayShell } from "@/components/community/post-overlay-shell"
import { CommunityPostDetailView } from "@/components/community/post-detail"
import { getCommunityPost } from "@/lib/community"
import { getDictionary } from "@/lib/i18n"
import type { CommunityPostDetail } from "@/types/community"

/** Intercepted `/community/post/<id>` — soft navigations from the feed
 * render the full-screen overlay while the URL stays shareable; hard
 * navigations bypass interception entirely and render the real page in
 * `community/post/[id]`. A post that cannot be loaded (deleted, hidden,
 * backend down) degrades to an inline error inside the overlay rather
 * than a not-found cascade mid-navigation. */
export default async function InterceptedPostPage({
  params,
}: {
  params: Promise<{ lang: string; id: string }>
}) {
  const { id } = await params
  const dictionary = await getDictionary()
  const postId = Number(id)

  let post: CommunityPostDetail | null = null
  if (Number.isInteger(postId) && postId > 0) {
    post = await getCommunityPost(postId).catch(() => null)
  }

  return (
    <PostOverlayShell postId={postId} title={post?.title ?? dictionary.community.title}>
      {post ? (
        <CommunityPostDetailView post={post} />
      ) : (
        <p className="px-5 py-16 text-center text-[15px] text-muted-foreground">
          {dictionary.community.detailError}
        </p>
      )}
    </PostOverlayShell>
  )
}
