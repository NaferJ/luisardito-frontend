import { interpolate } from '@/lib/i18n/shared'

export interface RelativeTimeLabels {
  now: string
  minutes: string
  hours: string
  days: string
}

/** Twitter-style timestamp: "now", "5m", "3h", "2d" up to 7 days, then a
 * short localized date ("Jan 5" / "5 ene", with year when it differs). */
export function formatRelativeTime(
  value: string | Date,
  locale: string,
  labels: RelativeTimeLabels,
): string {
  const date = typeof value === 'string' ? new Date(value) : value
  const diffSeconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000))

  const minutes = Math.floor(diffSeconds / 60)
  if (minutes < 1) return labels.now
  const hours = Math.floor(minutes / 60)
  if (hours < 1) return interpolate(labels.minutes, { n: minutes })
  const days = Math.floor(hours / 24)
  if (days < 1) return interpolate(labels.hours, { n: hours })
  if (days < 7) return interpolate(labels.days, { n: days })

  return new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
    ...(date.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' as const } : {}),
  }).format(date)
}

export interface TimeLeftLabels {
  days: string
  hours: string
  minutes: string
  lessThanMinute: string
}

/** Countdown for a deadline ("5h left" / "Termina en 5 h"). Computed at render
 * time — callers that need a live countdown must re-render themselves. */
export function formatTimeLeft(endsAt: string | Date, labels: TimeLeftLabels): string {
  const end = typeof endsAt === 'string' ? new Date(endsAt) : endsAt
  const diffSeconds = Math.floor((end.getTime() - Date.now()) / 1000)

  const minutes = Math.floor(diffSeconds / 60)
  if (minutes < 1) return labels.lessThanMinute
  const hours = Math.floor(minutes / 60)
  if (hours < 1) return interpolate(labels.minutes, { n: minutes })
  const days = Math.floor(hours / 24)
  if (days < 1) return interpolate(labels.hours, { n: hours })
  return interpolate(labels.days, { n: days })
}
