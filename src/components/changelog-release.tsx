import type {
  ChangelogChange,
  ChangelogRelease,
  ChangeType,
} from "@/content/changelog/types"
import type { Locale } from "@/lib/i18n/locales"

const tagStyles: Record<ChangeType, string> = {
  added: "text-changelog-added",
  improved: "text-changelog-improved",
  fixed: "text-destructive",
}

const typeOrder: Record<ChangeType, number> = {
  fixed: 0,
  added: 1,
  improved: 2,
}

const githubRepositoryUrl = "https://github.com/NaferJ/luisardito-frontend"

function formatDate(iso: string, locale: Locale): string {
  const date = new Date(iso + "T00:00:00")
  if (Number.isNaN(date.getTime())) {
    return iso
  }
  return date.toLocaleDateString(locale === "es" ? "es-ES" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

function groupChangesByType(changes: ChangelogChange[]): [ChangeType, ChangelogChange[]][] {
  const groups = new Map<ChangeType, ChangelogChange[]>()
  for (const change of changes) {
    const group = groups.get(change.type)
    if (group) {
      group.push(change)
    } else {
      groups.set(change.type, [change])
    }
  }
  return [...groups.entries()].sort(([a], [b]) => typeOrder[a] - typeOrder[b])
}

export function ChangelogReleaseSection({
  release,
  locale,
  labels,
  compareFrom,
}: Readonly<{
  release: ChangelogRelease
  locale: Locale
  labels: Record<ChangeType, string> & {
    githubRelease: string
    compareChanges: string
  }
  compareFrom?: string
}>) {
  const groups = groupChangesByType(release.changes)
  const compareUrl = compareFrom
    ? `${githubRepositoryUrl}/compare/${compareFrom}...${release.version}`
    : null

  return (
    <article id={release.version} className="scroll-mt-24">
      <div className="flex flex-col gap-2">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <h2 className="text-sm font-bold text-foreground/90">{release.version}</h2>
            <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1 text-xs font-medium text-muted-foreground">
              <span aria-hidden="true">•</span>
              <a
                href={`${githubRepositoryUrl}/releases/tag/${release.version}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${labels.githubRelease} ${release.version}`}
                className="transition-colors hover:text-foreground"
              >
                {labels.githubRelease}
              </a>
              {compareUrl && (
                <>
                  <span aria-hidden="true">•</span>
                  <a
                    href={compareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${labels.compareChanges} ${release.version}`}
                    className="transition-colors hover:text-foreground"
                  >
                    {labels.compareChanges}
                  </a>
                </>
              )}
            </div>
          </div>
          <time dateTime={release.date} className="text-xs font-semibold text-muted-foreground">
            {formatDate(release.date, locale)}
          </time>
        </div>
        <p className="max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
          {release.title[locale]}
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-8">
        {groups.map(([type, changes]) => (
          <ul key={type} className="flex flex-col gap-2">
            {changes.map((change, index) => (
              <li key={`${type}-${index}`} className="flex gap-3">
                <span
                  className={`min-w-16 shrink-0 whitespace-nowrap text-[15px] font-bold leading-relaxed ${tagStyles[type]}`}
                >
                  {labels[type]}
                </span>
                <span className="min-w-0 flex-1 text-[15px] leading-relaxed text-foreground/85">
                  {change.text[locale]}
                </span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </article>
  )
}
