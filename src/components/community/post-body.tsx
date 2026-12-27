"use client"

import { Fragment, type ReactNode } from "react"
import { cn } from "@/lib/utils"

const HASHTAG = /^#[\p{L}\p{N}_]+$/u

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

/** Splits one plain-text (non-hashtag) part around case-insensitive exact
 * matches of the highlight query and wraps each match in a gold-tinted
 * <mark>. Capturing-group split interleaves matches at odd indices. */
function renderPlainPart(part: string, highlight: string | undefined, partKey: number): ReactNode {
  const query = highlight?.trim()
  if (!query) return <Fragment key={partKey}>{part}</Fragment>
  const pieces = part.split(new RegExp(`(${escapeRegExp(query)})`, "giu"))
  return (
    <Fragment key={partKey}>
      {pieces.map((piece, index) =>
        index % 2 === 1 ? (
          <mark key={index} className="rounded-sm bg-gold/20 text-gold">
            {piece}
          </mark>
        ) : (
          <Fragment key={index}>{piece}</Fragment>
        ),
      )}
    </Fragment>
  )
}

/** Renders post body with hashtags tinted gold. Tags are plain text, not
 * links. Shared by the feed card (15px) and the post overlay (20px).
 *
 * The optional highlight (search query) only applies outside hashtags:
 * the hashtag split runs first and tags keep their uniform gold styling,
 * so a highlight never starts or ends inside a tag. The trade-off is that
 * a hashtag whose text matches the query is not marked — correct rendering
 * of the tag token wins over highlight coverage. */
export function renderPostBody(body: string, highlight?: string): ReactNode {
  return body
    .split(/(#[\p{L}\p{N}_]+)/u)
    .map((part, index) =>
      HASHTAG.test(part) ? (
        <span key={index} className="font-medium text-gold">
          {part}
        </span>
      ) : (
        renderPlainPart(part, highlight, index)
      ),
    )
}

export function PostBody({
  body,
  size = "md",
  className,
  highlight,
}: Readonly<{
  body: string
  size?: "md" | "lg"
  className?: string
  highlight?: string
}>) {
  return (
    <p
      className={cn(
        "whitespace-pre-wrap leading-relaxed text-foreground [overflow-wrap:anywhere]",
        size === "lg" ? "text-[20px]" : "text-[15px]",
        className,
      )}
    >
      {renderPostBody(body, highlight)}
    </p>
  )
}
