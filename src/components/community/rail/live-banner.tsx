import { ArrowUpRight } from "lucide-react"
import type { BroadcasterStream } from "@/lib/broadcaster"
import type { Dictionary } from "@/lib/i18n/shared"

/** Kick live banner for the community rail — rendered only while
 * `stream.is_live`. Kept deliberately quiet: a small tinted status chip
 * and the stream title, so it reads as status rather than an ad. */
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
      className="group flex h-[60px] items-center gap-3 rounded-2xl bg-card px-5 outline-none transition-colors hover:bg-white/[0.03] focus-visible:ring-2 focus-visible:ring-gold"
    >
      <span className="flex h-5 shrink-0 items-center gap-1.5 rounded-full bg-[#53fc18]/10 px-2 text-[11px] font-medium text-[#53fc18]">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
        {dictionary.community.live}
      </span>
      <span className="min-w-0 flex-1 truncate text-[13px] text-card-foreground">
        {stream.title ?? dictionary.community.liveFallbackTitle}
      </span>
      <ArrowUpRight
        aria-hidden="true"
        className="size-4 shrink-0 text-muted-foreground transition-[color,transform] group-hover:-translate-y-px group-hover:translate-x-px group-hover:text-foreground motion-reduce:transition-none"
      />
    </a>
  )
}
