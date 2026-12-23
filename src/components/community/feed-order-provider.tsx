"use client"

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react"
import type { CommunityPost } from "@/types/community"

/** The feed's loaded posts in display order, exposed to the post overlay so
 * its prev/next chevrons can walk the same ordering and the more-posts rail
 * can reuse already-loaded preview data without a second fetch. The feed
 * populates the context; on a hard-loaded post page it stays empty and the
 * navigation chrome simply hides. */
type FeedOrderContextValue = {
  posts: CommunityPost[]
  setPosts: (posts: CommunityPost[]) => void
}

const FeedOrderContext = createContext<FeedOrderContextValue | null>(null)

export function FeedOrderProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [posts, setPostsState] = useState<CommunityPost[]>([])
  const setPosts = useCallback((next: CommunityPost[]) => setPostsState(next), [])
  const value = useMemo(() => ({ posts, setPosts }), [posts, setPosts])
  return <FeedOrderContext.Provider value={value}>{children}</FeedOrderContext.Provider>
}

export function useFeedOrder(): FeedOrderContextValue {
  const context = useContext(FeedOrderContext)
  if (!context) throw new Error("useFeedOrder must be used within FeedOrderProvider")
  return context
}
