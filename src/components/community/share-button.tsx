"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Share2 } from "lucide-react"
import { useI18n } from "@/components/i18n/provider"
import { localizeHref } from "@/components/i18n/locale-link"
import { cn } from "@/lib/utils"

/** Clipboard copy with a small legacy fallback for browsers where the async
 * Clipboard API is unavailable or denied. */
async function copyText(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return
    } catch {
      // Fall through to the textarea path below.
    }
  }

  const textarea = document.createElement("textarea")
  textarea.value = text
  textarea.setAttribute("readonly", "")
  textarea.style.position = "fixed"
  textarea.style.opacity = "0"
  document.body.appendChild(textarea)
  textarea.select()
  const copied = document.execCommand("copy")
  textarea.remove()
  if (!copied) throw new Error("Copy failed")
}

/** Share action for a post. Uses the native share sheet when available and
 * otherwise copies the absolute localized post URL, confirming with a small
 * transient toast. Guests can share freely. */
export function ShareButton({
  postId,
  size = "sm",
}: Readonly<{
  postId: number
  size?: "sm" | "lg"
}>) {
  const { dictionary, locale } = useI18n()
  const [notice, setNotice] = useState<"copied" | "error" | null>(null)
  const noticeTimeoutRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (noticeTimeoutRef.current !== null) window.clearTimeout(noticeTimeoutRef.current)
    }
  }, [])

  const showNotice = (next: "copied" | "error") => {
    setNotice(next)
    if (noticeTimeoutRef.current !== null) window.clearTimeout(noticeTimeoutRef.current)
    noticeTimeoutRef.current = window.setTimeout(() => setNotice(null), 2500)
  }

  const handleClick = async () => {
    const path = localizeHref(`/community/post/${postId}`, locale)
    const url = `${window.location.origin}${path}`

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ url })
        return
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return
        // A share-sheet failure other than cancellation falls back to copying.
      }
    }

    try {
      await copyText(url)
      showNotice("copied")
    } catch {
      showNotice("error")
    }
  }

  const large = size === "lg"

  return (
    <span className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => void handleClick()}
        aria-label={dictionary.community.sharePost}
        className={cn(
          "flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground",
          large ? "text-[14px]" : "text-[12px]",
        )}
      >
        <Share2 className={large ? "size-5" : "size-4"} aria-hidden="true" />
      </button>
      {notice && createPortal(
        <span
          role="status"
          className="fixed bottom-24 left-1/2 z-[90] -translate-x-1/2 rounded-full border border-border bg-popover px-4 py-2 text-[13px] font-medium whitespace-nowrap text-popover-foreground shadow-lg xl:bottom-5"
        >
          {notice === "copied" ? dictionary.community.linkCopied : dictionary.community.copyLinkError}
        </span>,
        document.body,
      )}
    </span>
  )
}
