export type CommunityAuthorBadge = 'creator' | 'mod' | 'dev'

export interface CommunityAuthor {
  id: number
  nickname: string
  avatar: string | null
  badge: CommunityAuthorBadge | null
}

export interface CommunityMedia {
  type: 'image' | 'video'
  url: string
  thumbnail_url?: string
  width?: number
  height?: number
}

export interface CommunityPollOption {
  id: number
  label: string
  position: number
  /** Null while results are hidden (viewer hasn't voted, poll not expired). */
  votes: number | null
}

export interface CommunityPoll {
  id: number
  ends_at: string
  /** Null while results are hidden (viewer hasn't voted, poll not expired). */
  total_votes: number | null
  expired: boolean
  /** Sorted by `position`. */
  options: CommunityPollOption[]
  /** The option id the viewer voted for, or null. Votes are final. */
  viewer_vote: number | null
}

export interface CommunityTopComment {
  id: number
  body: string
  like_count: number
  author: CommunityAuthor | null
  creado: string
}

/** `user` posts are written by people; `redemption`/`restock` posts are
 * written by the system when a canje is delivered or a product restocks. */
export type CommunityPostKind = 'user' | 'redemption' | 'restock'

/** Product embedded in a system post. Null on the post when the product row
 * is gone or soft-deleted (`eliminado`), so the card must degrade gracefully. */
export interface CommunityProductEmbed {
  id: number
  slug: string | null
  name: string
  image: string | null
  price: number
  stock: number | null
}

export interface CommunityPost {
  id: number
  kind: CommunityPostKind
  product: CommunityProductEmbed | null
  title: string | null
  body: string
  media: CommunityMedia[]
  pinned: boolean
  status: string
  view_count: number
  like_count: number
  save_count: number
  comment_count: number
  top_comment: CommunityTopComment | null
  poll: CommunityPoll | null
  author: CommunityAuthor | null
  creado: string
  actualizado: string
  edited_at: string | null
  viewer_liked: boolean
  viewer_saved: boolean
}

export type CommunityReportReason = 'spam' | 'harassment' | 'nsfw' | 'other'
export type CommunityReportTargetType = 'post' | 'comment'
export type CommunityReportStatus = 'open' | 'resolved'

/** `POST /api/community/(posts|comments)/<id>/report` — 201 response. */
export interface CommunityReport {
  id: number
  target_type: CommunityReportTargetType
  target_id: number
  reason: CommunityReportReason
  note: string | null
  status: CommunityReportStatus
  creado: string
}

export interface CommunityFeedPage {
  posts: CommunityPost[]
  total: number
  page: number
  limit: number
  pages: number
}

/** The backend threads comments one level deep: every reply is attached to
 * its top-level ancestor, so `replies` never nests further. A hidden
 * comment that still has visible replies survives as a placeholder with
 * `body: null`, `author: null` and `status: "hidden"`. */
export interface CommunityComment {
  id: number
  post_id: number
  parent_id: number | null
  body: string | null
  status: string
  pinned: boolean
  like_count: number
  viewer_liked: boolean
  author: CommunityAuthor | null
  creado: string
  actualizado: string
  edited_at: string | null
  replies: CommunityComment[]
}

/** `GET /api/community/posts/<id>` — the post detail endpoint embeds the
 * full comment tree; there is no separate comments endpoint. */
export interface CommunityPostDetail extends CommunityPost {
  comments: CommunityComment[]
}

/** `GET /api/community/recent-redemptions` — bare array, newest first.
 * Any of user/product/cost_points can be null. */
export interface CommunityRecentRedemption {
  id: number
  user: { id: number; nickname: string; avatar: string | null } | null
  product: { id: number; name: string; image: string | null } | null
  cost_points: number | null
  created_at: string
}

/** `GET /api/community/weekly-top-earners` — bare array, rank order. */
export interface CommunityTopEarner {
  position: number
  user: { id: number; nickname: string; avatar: string | null }
  points: number
}
