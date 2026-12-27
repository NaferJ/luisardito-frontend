"use client"

import { useId, useState, type FormEvent } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { Check, Flag, Loader2, X } from "lucide-react"
import { useI18n } from "@/components/i18n/provider"
import { getKickOAuthUrl } from "@/lib/kick-auth"
import { CommunityRequestError, reportCommunityContent } from "@/lib/community-client"
import { interpolate } from "@/lib/i18n/shared"
import { cn } from "@/lib/utils"
import type { CommunityReportReason, CommunityReportTargetType } from "@/types/community"

const REPORT_NOTE_MAX_LENGTH = 500
const REPORT_REASONS: CommunityReportReason[] = ["spam", "harassment", "nsfw", "other"]

type ReportView = "form" | "success" | "duplicate"

/** Reusable report modal for posts and comments. The parent opens it from
 * an overflow menu; the dialog owns the reason picker, optional note,
 * submit state, duplicate-report state, and retryable generic errors. */
export function ReportDialog({
  targetType,
  targetId,
  open,
  onOpenChange,
}: Readonly<{
  targetType: CommunityReportTargetType
  targetId: number
  open: boolean
  onOpenChange: (open: boolean) => void
}>) {
  const { dictionary } = useI18n()
  const radioName = useId()
  const [reason, setReason] = useState<CommunityReportReason>("spam")
  const [note, setNote] = useState("")
  const [pending, setPending] = useState(false)
  const [view, setView] = useState<ReportView>("form")
  const [error, setError] = useState<string | null>(null)

  const reasonLabels: Record<CommunityReportReason, string> = {
    spam: dictionary.community.reportReasonSpam,
    harassment: dictionary.community.reportReasonHarassment,
    nsfw: dictionary.community.reportReasonNsfw,
    other: dictionary.community.reportReasonOther,
  }

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && pending) return
    onOpenChange(nextOpen)
  }

  const submit = async () => {
    if (pending) return
    setPending(true)
    setError(null)

    try {
      await reportCommunityContent(targetType, targetId, reason, note)
      setView("success")
    } catch (cause) {
      if (cause instanceof CommunityRequestError && cause.status === 401) {
        window.location.replace(getKickOAuthUrl())
        return
      }
      if (cause instanceof CommunityRequestError && cause.status === 409) {
        setView("duplicate")
      } else if (cause instanceof CommunityRequestError && cause.status === 400) {
        setError(dictionary.community.reportOwnContent)
      } else if (cause instanceof CommunityRequestError && cause.status === 429) {
        setError(dictionary.community.rateLimited)
      } else {
        setError(dictionary.community.reportError)
      }
    } finally {
      setPending(false)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void submit()
  }

  const title = targetType === "post"
    ? dictionary.community.reportPostTitle
    : dictionary.community.reportCommentTitle

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[80] min-h-dvh bg-black/60 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 supports-[-webkit-touch-callout:none]:absolute" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-[81] flex w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-lg border border-border bg-background p-5 text-foreground shadow-2xl outline-none transition-[scale,opacity] duration-100 ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 flex-col gap-1">
              <Dialog.Title className="text-[15px] font-semibold text-foreground">
                {view === "success"
                  ? dictionary.community.reportSuccessTitle
                  : view === "duplicate"
                    ? dictionary.community.reportAlreadyReportedTitle
                    : title}
              </Dialog.Title>
              {view === "form" && (
                <Dialog.Description className="text-[13px] text-muted-foreground">
                  {dictionary.community.reportDescription}
                </Dialog.Description>
              )}
            </div>
            <Dialog.Close
              type="button"
              disabled={pending}
              aria-label={dictionary.community.reportClose}
              className="flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-50"
            >
              <X className="size-4" aria-hidden="true" />
            </Dialog.Close>
          </div>

          {view === "form" ? (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <fieldset className="flex flex-col gap-2">
                <legend className="text-[12px] font-medium text-muted-foreground">
                  {dictionary.community.reportReasonLabel}
                </legend>
                <div className="grid gap-2">
                  {REPORT_REASONS.map((value) => (
                    <label
                      key={value}
                      className={cn(
                        "flex cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2 text-[14px] transition-colors",
                        reason === value
                          ? "border-gold bg-gold/10 text-foreground"
                          : "border-border text-muted-foreground hover:border-muted-foreground hover:text-foreground",
                      )}
                    >
                      <input
                        type="radio"
                        name={radioName}
                        value={value}
                        checked={reason === value}
                        onChange={() => setReason(value)}
                        disabled={pending}
                        className="size-3.5 shrink-0 accent-gold"
                      />
                      {reasonLabels[value]}
                    </label>
                  ))}
                </div>
              </fieldset>

              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-medium text-muted-foreground">
                  {dictionary.community.reportNoteLabel}
                </span>
                <textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder={dictionary.community.reportNotePlaceholder}
                  maxLength={REPORT_NOTE_MAX_LENGTH}
                  rows={4}
                  disabled={pending}
                  className="w-full resize-none rounded-md border border-border bg-background px-3 py-2 text-[14px] text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-gold disabled:opacity-60"
                />
                <span
                  className="self-end text-[11px] text-muted-foreground"
                  aria-label={interpolate(dictionary.community.charactersAria, {
                    count: note.length,
                    max: REPORT_NOTE_MAX_LENGTH,
                  })}
                >
                  {note.length}/{REPORT_NOTE_MAX_LENGTH}
                </span>
              </label>

              {error && (
                <div role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-[13px] text-destructive">
                  {error}
                </div>
              )}

              <div className="flex items-center justify-end gap-3">
                <Dialog.Close
                  type="button"
                  disabled={pending}
                  className="flex h-9 items-center rounded-full border border-border px-5 text-[13px] font-medium text-foreground transition-colors hover:bg-secondary disabled:opacity-50"
                >
                  {dictionary.common.cancel}
                </Dialog.Close>
                <button
                  type="submit"
                  disabled={pending}
                  className="flex h-9 items-center gap-2 rounded-full bg-foreground px-5 text-[13px] font-medium text-background transition-opacity hover:opacity-85 disabled:opacity-50"
                >
                  {pending && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
                  {pending ? dictionary.community.reportSubmitting : dictionary.community.reportSubmit}
                </button>
              </div>
            </form>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-3 rounded-md border border-border bg-secondary/60 px-3 py-3">
                {view === "success" ? (
                  <Check className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                ) : (
                  <Flag className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                )}
                <p className="text-[14px] leading-relaxed text-foreground">
                  {view === "success"
                    ? dictionary.community.reportSuccessMessage
                    : dictionary.community.reportAlreadyReportedMessage}
                </p>
              </div>
              <div className="flex justify-end">
                <Dialog.Close
                  type="button"
                  className="flex h-9 items-center rounded-full bg-foreground px-5 text-[13px] font-medium text-background transition-opacity hover:opacity-85"
                >
                  {dictionary.community.reportClose}
                </Dialog.Close>
              </div>
            </div>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
