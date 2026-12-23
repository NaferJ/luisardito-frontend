import type { Metadata } from "next"
import { SiteShell } from "@/components/site-shell"
import { LandingContent } from "@/components/landing-content"
import { localeAlternates } from "@/lib/seo"

export function generateMetadata(): Metadata {
  return { alternates: localeAlternates('') }
}

export default function LandingPage() {
  return <SiteShell><LandingContent /></SiteShell>
}
