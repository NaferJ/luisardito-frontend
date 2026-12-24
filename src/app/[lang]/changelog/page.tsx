import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { lang } from "next/root-params"
import { SiteShell } from "@/components/site-shell"
import { ChangelogReleaseSection } from "@/components/changelog-release"
import { ChangelogVersionNav } from "@/components/changelog-version-nav"
import { releases } from "@/content/changelog"
import {
  defaultLocale,
  dictionaries,
  getDictionary,
  hasLocale,
  type Locale,
} from "@/lib/i18n"
import { localeAlternates } from "@/lib/seo"

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const locale: Locale = lang
  return {
    title: `${dictionaries[locale].changelog.title} — Luisardito`,
    description: dictionaries[locale].changelog.description,
    alternates: localeAlternates("/changelog"),
  }
}

export default async function ChangelogPage() {
  const [rawLang, dictionary] = await Promise.all([lang(), getDictionary()])
  const locale: Locale = hasLocale(rawLang) ? rawLang : defaultLocale
  const labels = {
    added: dictionary.changelog.added,
    improved: dictionary.changelog.improved,
    fixed: dictionary.changelog.fixed,
    githubRelease: dictionary.changelog.githubRelease,
    compareChanges: dictionary.changelog.compareChanges,
  }
  const versions = releases.map((release) => release.version)

  return (
    <SiteShell>
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 lg:grid lg:max-w-6xl lg:grid-cols-[9rem_minmax(0,1fr)] lg:gap-x-12">
        <div className="flex flex-col gap-3 pt-6 lg:col-start-2 lg:row-start-1">
          <h1 className="text-4xl font-semibold text-balance text-foreground sm:text-5xl">
            {dictionary.changelog.title}
          </h1>
          <p className="max-w-xl text-[15px] leading-relaxed text-pretty text-muted-foreground">
            {dictionary.changelog.description}
          </p>
        </div>
        {releases.length > 0 && (
          <ChangelogVersionNav versions={versions} label={dictionary.changelog.versions} />
        )}
        {releases.length === 0 ? (
          <p className="text-center text-[14px] text-muted-foreground lg:col-start-2 lg:row-start-2">
            {dictionary.changelog.empty}
          </p>
        ) : (
          <div className="mt-4 flex flex-col gap-40 sm:gap-48 lg:col-start-2 lg:row-start-2">
            {releases.map((release, index) => (
              <ChangelogReleaseSection
                key={release.version}
                release={release}
                locale={locale}
                labels={labels}
                compareFrom={release.compareFrom ?? releases[index + 1]?.version}
              />
            ))}
          </div>
        )}
      </div>
    </SiteShell>
  )
}
