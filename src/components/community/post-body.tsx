"use client"

import { Fragment, type ReactNode } from "react"
import { cn } from "@/lib/utils"

const HASHTAG = /^#[\p{L}\p{N}_]+$/u

/** Renders post body with hashtags tinted gold. Tags are plain text, not
 * links. Shared by the feed card (15px) and the post overlay (20px). */
export function renderPostBody(body: string): ReactNode {
  return body
    .split(/(#[\p{L}\p{N}_]+)/u)
    .map((part, index) =>
      HASHTAG.test(part) ? (
        <span key={index} className="font-medium text-gold">
          {part}
        </span>
      ) : (
        <Fragment key={index}>{part}</Fragment>
      ),
    )
}

export function PostBody({
  body,
  size = "md",
  className,
}: Readonly<{
  body: string
  size?: "md" | "lg"
  className?: string
}>) {
  return (
    <p
      className={cn(
        "whitespace-pre-wrap leading-relaxed text-foreground [overflow-wrap:anywhere]",
        size === "lg" ? "text-[20px]" : "text-[15px]",
        className,
      )}
    >
      {renderPostBody(body)}
    </p>
  )
}
