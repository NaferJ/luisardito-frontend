import { ArrowUpRight } from "lucide-react"
import type { BroadcasterStream } from "@/lib/broadcaster"
import type { Dictionary } from "@/lib/i18n/shared"

/** Kick live banner for the community rail — rendered only while
 * `stream.is_live`. Kept deliberately quiet: a compact status line and the
 * stream title in the same card language as the rest of the rail, so it
 * reads as status rather than an ad. */
export function LiveBanner({
  channelUrl,
  stream,
  dictionary,
}: Readonly<{
  channelUrl: string
  stream: BroadcasterStream
  dictionary: Dictionary
}>) {
  return (
    <a
      href={channelUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={dictionary.community.watchOnKick}
      className="group flex min-h-16 items-center gap-3 rounded-2xl bg-card px-4 py-3 outline-none transition-colors hover:bg-white/[0.03] focus-visible:ring-2 focus-visible:ring-gold"
    >
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-[#53fc18] uppercase">
          <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />
          {dictionary.community.live}
        </span>
        <span className="truncate text-[13px] font-medium text-card-foreground">
          {stream.title ?? dictionary.community.liveFallbackTitle}
        </span>
      </span>
      <ArrowUpRight
        aria-hidden="true"
        className="size-4 shrink-0 text-muted-foreground transition-[color,transform] group-hover:-translate-y-px group-hover:translate-x-px group-hover:text-foreground motion-reduce:transition-none"
      />
    </a>
  )
}
