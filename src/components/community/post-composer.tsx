"use client"

import { useEffect, useRef, useState, type ChangeEvent } from "react"
import { Image as ImageIcon, ListChecks, X } from "lucide-react"
import { useI18n } from "@/components/i18n/provider"
import { useUser } from "@/components/user-provider"
import { CommunityAvatar } from "@/components/community/community-author"
import {
  POLL_DEFAULT_DURATION_HOURS,
  PollEditor,
} from "@/components/community/poll-editor"
import {
  COMMUNITY_POST_BODY_MAX_LENGTH,
  CommunityRequestError,
  createPost,
} from "@/lib/community-client"
import {
  IMAGE_UPLOAD_MAX_SIZE_MB,
  uploadImageToCloudinary,
  validateImageUploadFile,
} from "@/lib/cloudinary-upload"
import { getKickOAuthUrl } from "@/lib/kick-auth"
import { interpolate } from "@/lib/i18n/shared"
import { cn } from "@/lib/utils"
import type { CommunityAuthor, CommunityMedia, CommunityPost } from "@/types/community"

const MAX_MEDIA_ITEMS = 4
const COMMUNITY_IMAGE_FOLDER = "luisardito-shop/community"
const TEXTAREA_MAX_HEIGHT_PX = 320
const COUNTER_VISIBLE_AT = COMMUNITY_POST_BODY_MAX_LENGTH - 500

type ComposerMediaItem = {
  id: string
  file: File
  previewUrl: string
  status: "uploading" | "ready" | "error"
  progress: number
  media: CommunityMedia | null
}

/** Post composer at the top of the community feed. Images upload directly
 * from the browser to Cloudinary with the same unsigned preset and validation
 * constraints as the admin product uploader; only the resulting Cloudinary
 * URLs and dimensions are sent to the backend. */
export function PostComposer({
  onPosted,
}: Readonly<{
  onPosted: (post: CommunityPost) => void
}>) {
  const { dictionary } = useI18n()
  const user = useUser()
  const [body, setBody] = useState("")
  const [mediaItems, setMediaItems] = useState<ComposerMediaItem[]>([])
  // Images and polls are mutually exclusive: the poll toggle is disabled
  // while images are attached, the image button while the editor is open.
  const [pollOpen, setPollOpen] = useState(false)
  const [pollOptions, setPollOptions] = useState<string[]>(["", ""])
  const [pollDurationHours, setPollDurationHours] = useState(POLL_DEFAULT_DURATION_HOURS)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [mediaError, setMediaError] = useState<string | null>(null)
  const [rateLimitNotice, setRateLimitNotice] = useState<string | null>(null)
  const growRef = useRef<HTMLTextAreaElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const objectUrlsRef = useRef(new Set<string>())
  const nextMediaIdRef = useRef(0)
  const rateLimitTimeoutRef = useRef<number | null>(null)

  // Auto-grow the open input with the draft, capped so very long posts scroll
  // inside the composer instead of pushing the whole feed down.
  useEffect(() => {
    const textarea = growRef.current
    if (!textarea) return
    textarea.style.height = "0px"
    textarea.style.height = `${Math.min(textarea.scrollHeight, TEXTAREA_MAX_HEIGHT_PX)}px`
  }, [body])

  useEffect(() => {
    const objectUrls = objectUrlsRef.current
    return () => {
      for (const url of objectUrls) URL.revokeObjectURL(url)
      objectUrls.clear()
    }
  }, [])

  useEffect(
    () => () => {
      if (rateLimitTimeoutRef.current !== null) {
        window.clearTimeout(rateLimitTimeoutRef.current)
      }
    },
    [],
  )

  if (!user) {
    return (
      <div className="flex items-center justify-between gap-3 px-5 py-3.5">
        <p className="min-w-0 text-[14px] text-muted-foreground">
          {dictionary.community.loginToPost}
        </p>
        <button
          type="button"
          onClick={() => window.location.replace(getKickOAuthUrl())}
          className="h-8 shrink-0 rounded-full bg-secondary px-3.5 text-[13px] font-medium text-foreground transition-colors hover:bg-accent"
        >
          {dictionary.common.login}
        </button>
      </div>
    )
  }

  const displayName =
    user.nickname ?? user.kick_username ?? user.display_name ?? user.nombre ?? user.email ?? "?"
  const viewerAuthor: CommunityAuthor = {
    id: user.id,
    nickname: displayName,
    avatar: user.kick_data?.avatar_url ?? user.avatar_url ?? user.kick_avatar ?? null,
    badge: null,
  }

  const revokePreviewUrl = (previewUrl: string) => {
    if (!previewUrl.startsWith("blob:")) return
    URL.revokeObjectURL(previewUrl)
    objectUrlsRef.current.delete(previewUrl)
  }

  const updateMediaItem = (id: string, updates: Partial<ComposerMediaItem>) => {
    setMediaItems((current) =>
      current.map((item) => (item.id === id ? { ...item, ...updates } : item)),
    )
  }

  const startUpload = async (id: string, file: File) => {
    updateMediaItem(id, { status: "uploading", progress: 0 })
    try {
      const uploaded = await uploadImageToCloudinary({
        file,
        folder: COMMUNITY_IMAGE_FOLDER,
        onProgress: (progress) => updateMediaItem(id, { progress }),
      })
      updateMediaItem(id, {
        status: "ready",
        progress: 100,
        media: {
          type: "image",
          url: uploaded.url,
          width: uploaded.width,
          height: uploaded.height,
        },
      })
    } catch {
      updateMediaItem(id, { status: "error" })
    }
  }

  const validationMessage = (failure: "type" | "size"): string =>
    failure === "type"
      ? dictionary.community.imageWrongType
      : interpolate(dictionary.community.imageTooBig, { n: IMAGE_UPLOAD_MAX_SIZE_MB })

  const addFiles = (files: File[]) => {
    if (files.length === 0) return

    const remainingSlots = MAX_MEDIA_ITEMS - mediaItems.length
    if (remainingSlots <= 0) {
      setMediaError(dictionary.community.imageLimit)
      return
    }

    let validationError: string | null = null
    const accepted: File[] = []
    for (const file of Array.from(files)) {
      if (accepted.length >= remainingSlots) {
        validationError = dictionary.community.imageLimit
        break
      }
      const failure = validateImageUploadFile(file)
      if (failure) {
        validationError = validationMessage(failure)
        continue
      }
      accepted.push(file)
    }
    setMediaError(validationError)

    const nextItems = accepted.map((file) => {
      nextMediaIdRef.current += 1
      const previewUrl = URL.createObjectURL(file)
      objectUrlsRef.current.add(previewUrl)
      return {
        id: `media-${nextMediaIdRef.current}`,
        file,
        previewUrl,
        status: "uploading" as const,
        progress: 0,
        media: null,
      }
    })
    if (nextItems.length === 0) return

    setMediaItems((current) => [...current, ...nextItems])
    for (const item of nextItems) {
      void startUpload(item.id, item.file)
    }
  }

  const onFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    // Copy the selection before clearing the input: input.files is live in
    // Chromium, so resetting the value first empties the FileList and the
    // attachment is lost.
    const files = Array.from(event.currentTarget.files ?? [])
    event.currentTarget.value = ""
    addFiles(files)
  }

  const removeMediaItem = (id: string) => {
    const item = mediaItems.find((candidate) => candidate.id === id)
    if (item) revokePreviewUrl(item.previewUrl)
    setMediaItems((current) => current.filter((candidate) => candidate.id !== id))
  }

  const retryMediaItem = (id: string) => {
    const item = mediaItems.find((candidate) => candidate.id === id)
    if (!item || item.status !== "error") return
    void startUpload(id, item.file)
  }

  const uploadsInFlight = mediaItems.some((item) => item.status === "uploading")
  const failedUploads = mediaItems.some((item) => item.status === "error")
  // Mirrors the backend rules: every option must be non-empty after trim
  // and no two trimmed labels may be identical.
  const trimmedPollOptions = pollOptions.map((option) => option.trim())
  const pollValid =
    trimmedPollOptions.every((option) => option.length > 0) &&
    new Set(trimmedPollOptions).size === trimmedPollOptions.length
  const canSubmit =
    body.trim().length > 0 &&
    !pending &&
    !uploadsInFlight &&
    !failedUploads &&
    (!pollOpen || pollValid)

  const submit = async () => {
    const trimmed = body.trim()
    if (!canSubmit || trimmed.length === 0) return
    setPending(true)
    setError(null)
    setRateLimitNotice(null)

    try {
      const uploadedMedia = mediaItems.flatMap((item) => (item.media ? [item.media] : []))
      const poll = pollOpen
        ? { options: trimmedPollOptions, duration_hours: pollDurationHours }
        : undefined
      const post = await createPost(trimmed, uploadedMedia, poll)
      for (const item of mediaItems) revokePreviewUrl(item.previewUrl)
      setMediaItems([])
      setMediaError(null)
      setBody("")
      setPollOpen(false)
      setPollOptions(["", ""])
      setPollDurationHours(POLL_DEFAULT_DURATION_HOURS)
      onPosted(post)
    } catch (cause) {
      if (cause instanceof CommunityRequestError && cause.status === 401) {
        window.location.replace(getKickOAuthUrl())
        return
      }
      if (cause instanceof CommunityRequestError && cause.status === 429) {
        setRateLimitNotice(dictionary.community.rateLimited)
        if (rateLimitTimeoutRef.current !== null) {
          window.clearTimeout(rateLimitTimeoutRef.current)
        }
        rateLimitTimeoutRef.current = window.setTimeout(() => {
          setRateLimitNotice(null)
          rateLimitTimeoutRef.current = null
        }, 4000)
      } else {
        setError(
          cause instanceof CommunityRequestError && cause.message
            ? cause.message
            : dictionary.community.postError,
        )
      }
    } finally {
      setPending(false)
    }
  }

  const showCounter = body.length >= COUNTER_VISIBLE_AT

  return (
    <div className="flex gap-3 px-5 py-4">
      <CommunityAvatar author={viewerAuthor} size={40} />

      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <textarea
          ref={growRef}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          rows={1}
          maxLength={COMMUNITY_POST_BODY_MAX_LENGTH}
          placeholder={dictionary.community.postComposerPlaceholder}
          aria-label={dictionary.community.postComposerPlaceholder}
          disabled={pending}
          className="min-h-[40px] w-full resize-none rounded-lg bg-transparent px-2 py-2 text-[17px] leading-snug text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-gold/70 disabled:opacity-60"
        />

        {mediaItems.length > 0 && (
          <div
            className={cn(
              "grid gap-2",
              mediaItems.length > 1 ? "grid-cols-2" : "grid-cols-1",
            )}
          >
            {mediaItems.map((item) => (
              <div
                key={item.id}
                className={cn(
                  "relative overflow-hidden rounded-xl border border-border bg-secondary",
                  mediaItems.length > 1 ? "aspect-square" : "aspect-[16/10]",
                )}
              >
                {/* Blob previews are local object URLs, which next/image does not optimize. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.previewUrl}
                  alt=""
                  className={cn(
                    "size-full object-cover transition-opacity",
                    item.status === "uploading" && "opacity-70",
                  )}
                />

                <button
                  type="button"
                  onClick={() => removeMediaItem(item.id)}
                  aria-label={dictionary.community.removeImage}
                  className="absolute right-2 top-2 flex size-6 items-center justify-center rounded-full bg-background/85 text-foreground shadow-sm transition-colors hover:bg-background"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>

                {item.status === "uploading" && (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background/85 to-transparent p-2 pt-6">
                    <div
                      role="progressbar"
                      aria-label={dictionary.community.uploadingImage}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={item.progress}
                      className="h-1 overflow-hidden rounded-full bg-secondary"
                    >
                      <div
                        className="h-full rounded-full bg-gold transition-all"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  </div>
                )}

                {item.status === "error" && (
                  <div className="absolute inset-x-1.5 bottom-1.5 flex items-center gap-2 rounded-lg bg-background/90 px-2 py-1.5">
                    <span className="min-w-0 flex-1 truncate text-[11px] text-destructive">
                      {dictionary.community.uploadError}
                    </span>
                    <button
                      type="button"
                      onClick={() => retryMediaItem(item.id)}
                      className="shrink-0 text-[11px] font-medium text-gold hover:underline"
                    >
                      {dictionary.community.retry}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {mediaError && (
          <p role="alert" className="text-[12px] text-destructive">
            {mediaError}
          </p>
        )}

        {pollOpen && (
          <PollEditor
            options={pollOptions}
            durationHours={pollDurationHours}
            onOptionsChange={setPollOptions}
            onDurationChange={setPollDurationHours}
            onRemove={() => {
              setPollOpen(false)
              setPollOptions(["", ""])
              setPollDurationHours(POLL_DEFAULT_DURATION_HOURS)
            }}
            disabled={pending}
          />
        )}

        <div className="flex items-center justify-between gap-3 pt-0.5">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={pending || pollOpen || mediaItems.length >= MAX_MEDIA_ITEMS}
              aria-label={dictionary.community.addImage}
              className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
            >
              <ImageIcon className="size-[18px]" aria-hidden="true" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
              multiple
              onChange={onFileInputChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => setPollOpen((open) => !open)}
              disabled={pending || mediaItems.length > 0}
              aria-pressed={pollOpen}
              aria-label={dictionary.community.addPoll}
              className={cn(
                "flex size-9 items-center justify-center rounded-full transition-colors hover:bg-secondary hover:text-foreground disabled:pointer-events-none disabled:opacity-40",
                pollOpen ? "text-gold" : "text-muted-foreground",
              )}
            >
              <ListChecks className="size-[18px]" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            {showCounter && (
              <span
                aria-label={interpolate(dictionary.community.charactersAria, {
                  count: body.length,
                  max: COMMUNITY_POST_BODY_MAX_LENGTH,
                })}
                className="text-[12px] tabular-nums text-muted-foreground"
              >
                {body.length}/{COMMUNITY_POST_BODY_MAX_LENGTH}
              </span>
            )}
            <button
              type="button"
              onClick={() => void submit()}
              disabled={!canSubmit}
              aria-label={dictionary.community.postAria}
              className={cn(
                "h-9 rounded-full bg-foreground px-4 text-[13px] font-medium text-background transition-[opacity,transform] duration-150 active:scale-95 disabled:pointer-events-none disabled:opacity-40",
                canSubmit && "hover:opacity-85",
              )}
            >
              {dictionary.community.post}
            </button>
          </div>
        </div>

        {rateLimitNotice && (
          <p role="status" className="text-[12px] text-muted-foreground">
            {rateLimitNotice}
          </p>
        )}
        {error && (
          <p role="alert" className="text-[12px] text-muted-foreground">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}
