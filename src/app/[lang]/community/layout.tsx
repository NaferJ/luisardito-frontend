import type { ReactNode } from "react"
import { FeedOrderProvider } from "@/components/community/feed-order-provider"

/** Community section layout: renders the feed (children) alongside the
 * `@modal` parallel-route slot used by the intercepted post overlay. The
 * feed-order context bridges the two slots — the feed publishes its post
 * ordering, the overlay consumes it for prev/next and the more-posts
 * rail. */
export default function CommunityLayout({
  children,
  modal,
}: Readonly<{
  children: ReactNode
  modal: ReactNode
}>) {
  return (
    <FeedOrderProvider>
      {children}
      {modal}
    </FeedOrderProvider>
  )
}
