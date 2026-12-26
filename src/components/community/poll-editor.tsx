"use client"

import { X } from "lucide-react"
import { useI18n } from "@/components/i18n/provider"
import { interpolate } from "@/lib/i18n/shared"

export const POLL_MIN_OPTIONS = 2
export const POLL_MAX_OPTIONS = 4
export const POLL_OPTION_MAX_LENGTH = 100
export const POLL_DEFAULT_DURATION_HOURS = 24

const DURATION_CHOICES = [1, 6, 24, 72, 168] as const

/** Controlled poll option/duration editor for the post composer. Mirrors
 * the backend rules: 2–4 options of ≤100 chars each, duration 1–168h.
 * Validation (non-empty, no duplicates) lives in the composer; this only
 * renders the duplicate hint for the current options. */
export function PollEditor({
  options,
  durationHours,
  onOptionsChange,
  onDurationChange,
  onRemove,
  disabled,
}: Readonly<{
  options: string[]
  durationHours: number
  onOptionsChange: (options: string[]) => void
  onDurationChange: (hours: number) => void
  onRemove: () => void
  disabled: boolean
}>) {
  const { dictionary } = useI18n()

  const nonEmpty = options.map((option) => option.trim()).filter(Boolean)
  const hasDuplicates = new Set(nonEmpty).size !== nonEmpty.length

  const setOption = (index: number, value: string) => {
    onOptionsChange(options.map((option, i) => (i === index ? value : option)))
  }

  const removeOption = (index: number) => {
    onOptionsChange(options.filter((_, i) => i !== index))
  }

  const durationLabel = (hours: number): string => {
    switch (hours) {
      case 1: return dictionary.community.pollDuration1h
      case 6: return dictionary.community.pollDuration6h
      case 24: return dictionary.community.pollDuration1d
      case 72: return dictionary.community.pollDuration3d
      default: return dictionary.community.pollDuration7d
    }
  }

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border p-3">
      {options.map((option, index) => {
        const placeholder = interpolate(dictionary.community.pollOptionPlaceholder, {
          n: index + 1,
        })
        return (
          <div key={index} className="flex items-center gap-1.5">
            <input
              value={option}
              onChange={(event) => setOption(index, event.target.value)}
              maxLength={POLL_OPTION_MAX_LENGTH}
              placeholder={placeholder}
              aria-label={placeholder}
              disabled={disabled}
              className="h-10 min-w-0 flex-1 rounded-lg border border-border bg-transparent px-3 text-[14px] text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-gold/70 disabled:opacity-60"
            />
            {index >= POLL_MIN_OPTIONS && (
              <button
                type="button"
                onClick={() => removeOption(index)}
                disabled={disabled}
                aria-label={dictionary.community.removePollOption}
                className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </div>
        )
      })}

      {options.length < POLL_MAX_OPTIONS && (
        <button
          type="button"
          onClick={() => onOptionsChange([...options, ""])}
          disabled={disabled}
          className="w-fit text-[13px] text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
        >
          {dictionary.community.addPollOption}
        </button>
      )}

      <div className="flex items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-[13px] text-muted-foreground">
          {dictionary.community.pollLength}
          <select
            value={durationHours}
            onChange={(event) => onDurationChange(Number(event.target.value))}
            disabled={disabled}
            className="h-9 rounded-lg border border-border bg-transparent px-2 text-[13px] text-foreground outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-gold/70 disabled:opacity-60"
          >
            {DURATION_CHOICES.map((hours) => (
              <option key={hours} value={hours}>
                {durationLabel(hours)}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={onRemove}
          disabled={disabled}
          className="text-[13px] text-muted-foreground transition-colors hover:text-destructive disabled:pointer-events-none disabled:opacity-40"
        >
          {dictionary.community.removePoll}
        </button>
      </div>

      {hasDuplicates && (
        <p role="status" className="text-[12px] text-muted-foreground">
          {dictionary.community.pollDuplicateOptions}
        </p>
      )}
    </div>
  )
}
