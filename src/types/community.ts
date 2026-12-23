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

export interface CommunityTopComment {
  id: number
  body: string
  like_count: number
  author: CommunityAuthor | null
  creado: string
}

export interface CommunityPost {
  id: number
  title: string | null
  body: string
  media: CommunityMedia[]
  pinned: boolean
  status: string
  view_count: number
  like_count: number
  comment_count: number
  top_comment: CommunityTopComment | null
  author: CommunityAuthor | null
  creado: string
  actualizado: string
  edited_at: string | null
  viewer_liked: boolean
}

export interface CommunityFeedPage {
  posts: CommunityPost[]
  total: number
  page: number
  limit: number
  pages: number
}
