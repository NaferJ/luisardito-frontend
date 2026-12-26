import { ArrowUpRight } from "lucide-react"
import type { BroadcasterStream } from "@/lib/broadcaster"
import type { Dictionary } from "@/lib/i18n/shared"

/** Kick live banner for the community rail — rendered only while
 * `stream.is_live`. The whole card links to the channel page. */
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
      className="flex h-[60px] items-center gap-3 rounded-2xl bg-card px-5 transition-colors hover:bg-secondary"
    >
      <span className="relative flex size-2 shrink-0">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#53fc18] opacity-60 motion-reduce:animate-none" />
        <span className="relative inline-flex size-2 rounded-full bg-[#53fc18]" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col justify-center">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#53fc18]">
          {dictionary.community.liveOnKick}
        </span>
        {stream.title && (
          <span className="truncate text-[13px] font-medium text-card-foreground">
            {stream.title}
          </span>
        )}
      </span>
      <span className="flex h-7 shrink-0 items-center gap-1 rounded-full bg-foreground px-3 text-[12px] font-medium text-background">
        {dictionary.community.watch}
        <ArrowUpRight className="size-3.5" aria-hidden="true" />
      </span>
    </a>
  )
}
