"use client"

import { useEffect, type ReactNode, type MouseEvent } from "react"
import { useRouter } from "next/navigation"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { useI18n } from "@/components/i18n/provider"
import { useLocalizedRouter } from "@/components/i18n/use-localized-router"
import { useFeedOrder } from "@/components/community/feed-order-provider"
import { lockBodyScroll } from "@/lib/scroll-lock"
import { cn } from "@/lib/utils"

function ChromeButton({
  label,
  onClick,
  disabled,
  children,
}: Readonly<{
  label: string
  onClick: () => void
  disabled?: boolean
  children: ReactNode
}>) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="flex size-10 items-center justify-center rounded-full bg-secondary text-foreground shadow-sm transition-[colors,transform] duration-150 hover:bg-accent active:scale-95 disabled:pointer-events-none disabled:opacity-40"
    >
      {children}
    </button>
  )
}

/** Full-screen takeover overlay for the intercepted post route. Closing is
 * router.back() in every case (backdrop click, X button, Escape) so the
 * feed underneath — which never unmounts — keeps its exact scroll position.
 * The prev/next chevrons walk the feed ordering exposed by the
 * FeedOrderProvider and stay inside the modal. */
export function PostOverlayShell({
  postId,
  title,
  children,
}: Readonly<{
  postId: number
  title: string
  children: ReactNode
}>) {
  const { dictionary } = useI18n()
  const router = useRouter()
  const localizedRouter = useLocalizedRouter()
  const { posts } = useFeedOrder()

  const close = () => router.back()

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close()
    }
    window.addEventListener("keydown", onKeyDown)
    const unlock = lockBodyScroll()
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      unlock()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const index = posts.findIndex((post) => post.id === postId)
  const newer = index > 0 ? posts[index - 1] : null
  const older = index >= 0 && index < posts.length - 1 ? posts[index + 1] : null

  // Clicks that land on the dimmed margins (the scroll container or the
  // centering wrapper themselves, never inside the content panel) close
  // the overlay, so the whole dimmed area behaves like the backdrop.
  const closeOnVoid = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) close()
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background xl:bg-transparent">
      {/* Dim backdrop — desktop only, where underlying page peeking through
          is the design. On phone the sheet is opaque end to end. */}
      <button
        type="button"
        aria-hidden="true"
        tabIndex={-1}
        onClick={close}
        className="absolute inset-0 hidden cursor-default bg-black/60 xl:block"
      />

      {/* Phone top bar: close + title, sticky above the scroll column. */}
      <div className="relative z-10 flex items-center gap-3 border-b border-border bg-background px-4 py-3 xl:hidden">
        <button
          type="button"
          onClick={close}
          aria-label={dictionary.community.closePost}
          className="flex size-10 items-center justify-center rounded-full bg-secondary text-foreground transition-[colors,transform] duration-150 hover:bg-accent active:scale-95"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
        <span className="min-w-0 truncate text-[15px] font-semibold text-foreground">{title}</span>
      </div>

      {/* Desktop chrome: close + Esc hint top-left, prev/next top-right. */}
      <div className="pointer-events-none absolute top-4 right-4 left-4 z-20 hidden items-start justify-between xl:flex">
        <div className="pointer-events-auto flex items-center gap-2">
          <ChromeButton label={dictionary.community.closePost} onClick={close}>
            <X className="size-5" aria-hidden="true" />
          </ChromeButton>
          <span
            aria-hidden="true"
            className="rounded-full bg-secondary px-2.5 py-1 font-mono text-[11px] font-medium text-muted-foreground"
          >
            {dictionary.community.escKey}
          </span>
        </div>
        {index >= 0 && (
          // Replace the intercepted post URL while walking the feed. If these
          // were history pushes, Close/Escape would merely return to the
          // previous post overlay instead of dismissing back to the feed.
          <div className="pointer-events-auto flex items-center gap-2">
            <ChromeButton
              label={dictionary.community.previousPost}
              onClick={() => newer && localizedRouter.replace(`/community/post/${newer.id}`)}
              disabled={!newer}
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </ChromeButton>
            <ChromeButton
              label={dictionary.community.nextPost}
              onClick={() => older && localizedRouter.replace(`/community/post/${older.id}`)}
              disabled={!older}
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </ChromeButton>
          </div>
        )}
      </div>

      {/* Scrollable content layer. The opaque panel floats over the dimmed
          page — clicks that land on the dimmed margins (the container or
          centering wrapper themselves, never inside the panel) close.
          NOSONAR: click-on-void is a mouse convenience only; closing is
          fully keyboard-accessible through the Escape key and the focusable
          close button, so no keyboard listener belongs on these containers. */}
      <div // NOSONAR — typescript:S1082 false positive, see note above
        className={cn("relative z-10 flex-1 overflow-y-auto overscroll-contain")}
        onClick={closeOnVoid}
      >
        <div // NOSONAR — typescript:S1082 false positive, see note above
          className="mx-auto min-h-full w-full max-w-[1340px] xl:px-6 xl:py-10"
          onClick={closeOnVoid}
        >
          <div className="min-h-full bg-background xl:rounded-2xl xl:shadow-2xl">{children}</div>
        </div>
      </div>
    </div>
  )
}
