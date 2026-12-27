/** Pulse placeholder for a community post card while a page loads.
 * Shared by the infinite feed and the search results list. */
export function PostCardSkeleton() {
  return (
    <div aria-hidden="true" className="flex animate-pulse gap-3 px-5 py-4">
      <div className="size-10 shrink-0 rounded-full bg-secondary" />
      <div className="flex flex-1 flex-col gap-2.5">
        <div className="h-3.5 w-1/3 rounded-full bg-secondary" />
        <div className="h-3.5 w-full rounded-full bg-secondary" />
        <div className="h-3.5 w-2/3 rounded-full bg-secondary" />
      </div>
    </div>
  )
}
