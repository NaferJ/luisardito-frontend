"use client"

import Image from "next/image"
import { cn, safeImageUrl } from "@/lib/utils"
import type { CommunityMedia } from "@/types/community"

/** Post images: single image fills the column width (taller cap in the
 * overlay hero), multiple images tile into a 2-column grid. Video items
 * are skipped until the video player ships. Shared by the feed card and
 * the post overlay. */
export function PostMedia({
  media,
  alt,
  hero = false,
}: Readonly<{
  media: CommunityMedia[]
  alt: string
  hero?: boolean
}>) {
  const images = media
    .filter((item) => item.type === "image")
    .map((item) => ({ ...item, url: safeImageUrl(item.url) }))
    .filter((item): item is CommunityMedia & { url: string } => Boolean(item.url))
  if (images.length === 0) return null

  if (images.length === 1) {
    const image = images[0]
    return (
      <Image
        src={image.url}
        alt={alt}
        width={image.width ?? 1200}
        height={image.height ?? 675}
        sizes="(min-width: 1280px) 640px, 100vw"
        className={cn(
          "h-auto w-full rounded-2xl border border-border object-cover",
          hero ? "max-h-[640px]" : "max-h-[510px]",
        )}
      />
    )
  }

  return (
    <div className="grid grid-cols-2 gap-0.5 overflow-hidden rounded-2xl border border-border">
      {images.slice(0, 4).map((image, index) => (
        <div key={index} className={cn("relative", hero ? "aspect-[4/3]" : "aspect-square")}>
          <Image
            src={image.url}
            alt={alt}
            fill
            sizes="(min-width: 1280px) 320px, 50vw"
            className="object-cover"
          />
        </div>
      ))}
    </div>
  )
}
