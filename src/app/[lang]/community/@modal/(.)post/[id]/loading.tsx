import { PostOverlayShell } from "@/components/community/post-overlay-shell"
import { getDictionary } from "@/lib/i18n"

/** Instant overlay chrome while the intercepted post page streams in —
 * the shell (backdrop, close button, Esc) is interactive immediately and
 * the content area shows a skeleton. */
export default async function Loading() {
  const dictionary = await getDictionary()
  return (
    <PostOverlayShell postId={0} title={dictionary.community.title}>
      <div aria-hidden="true" className="flex animate-pulse flex-col gap-6 px-5 py-6 xl:flex-row xl:gap-8 xl:px-8 xl:py-8">
        <div className="flex flex-col gap-4 xl:w-[300px]">
          <div className="size-14 rounded-full bg-secondary" />
          <div className="h-3.5 w-2/3 rounded-full bg-secondary" />
          <div className="h-3.5 w-1/2 rounded-full bg-secondary" />
        </div>
        <div className="flex w-full max-w-[640px] flex-col gap-3">
          <div className="h-4 w-full rounded-full bg-secondary" />
          <div className="h-4 w-5/6 rounded-full bg-secondary" />
          <div className="h-4 w-2/3 rounded-full bg-secondary" />
        </div>
      </div>
    </PostOverlayShell>
  )
}
