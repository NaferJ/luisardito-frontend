"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

export function ChangelogVersionNav({
  versions,
  label,
}: Readonly<{
  versions: string[]
  label: string
}>) {
  const [activeVersion, setActiveVersion] = useState(versions[0])

  useEffect(() => {
    if (versions.length === 0) return

    let frame: number | null = null
    const updateActiveVersion = () => {
      frame = null
      const scrollingElement = document.scrollingElement ?? document.documentElement
      const maxScroll = scrollingElement.scrollHeight - window.innerHeight
      const atBottom = maxScroll > 0 && window.scrollY >= maxScroll - 2
      let current = atBottom ? versions[versions.length - 1] : versions[0]

      if (!atBottom) {
        const activationLine = 144
        for (const version of versions) {
          const element = document.getElementById(version)
          if (!element) continue
          if (element.getBoundingClientRect().top > activationLine) break
          current = version
        }
      }

      setActiveVersion(current)
    }
    const requestUpdate = () => {
      if (frame !== null) return
      frame = window.requestAnimationFrame(updateActiveVersion)
    }

    updateActiveVersion()
    window.addEventListener("scroll", requestUpdate, { passive: true })
    window.addEventListener("resize", requestUpdate)
    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame)
      window.removeEventListener("scroll", requestUpdate)
      window.removeEventListener("resize", requestUpdate)
    }
  }, [versions])

  return (
    <>
      <nav aria-label={label} className="flex w-full min-w-0 gap-2 overflow-x-auto pb-1 lg:hidden">
        {versions.map((version) => {
          const active = version === activeVersion
          return (
            <a
              key={version}
              href={`#${version}`}
              aria-current={active ? "location" : undefined}
              className={cn(
                "shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                active
                  ? "border-gold/60 bg-gold/10 text-foreground"
                  : "border-border/70 text-muted-foreground hover:text-foreground",
              )}
            >
              {version}
            </a>
          )
        })}
      </nav>

      <aside className="mt-4 hidden lg:col-start-1 lg:row-start-2 lg:block">
        <div className="sticky top-8 max-h-[calc(100vh-4rem)] overflow-y-auto pr-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
          <nav aria-label={label} className="mt-4 flex flex-col border-l border-border/70">
            {versions.map((version) => {
              const active = version === activeVersion
              return (
                <a
                  key={version}
                  href={`#${version}`}
                  aria-current={active ? "location" : undefined}
                  className={cn(
                    "-ml-px border-l-2 py-1.5 pl-3 text-[13px] transition-colors",
                    active
                      ? "border-gold font-medium text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  {version}
                </a>
              )
            })}
          </nav>
        </div>
      </aside>
    </>
  )
}
