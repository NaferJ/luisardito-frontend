"use client"

import { useState, type FormEvent } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { Search } from "lucide-react"
import { useI18n } from "@/components/i18n/provider"
import { useLocalizedRouter } from "@/components/i18n/use-localized-router"
import {
  COMMUNITY_SEARCH_QUERY_MAX_LENGTH,
  COMMUNITY_SEARCH_QUERY_MIN_LENGTH,
} from "@/lib/community-client"

/** Community search input. Rendered twice on the community page — once at
 * the top of the desktop right rail, once inline above the composer below
 * xl — but exactly one copy is visible at a time; both stay in sync because
 * the active query lives in the `?q=` URL param rather than in local state.
 *
 * Submit behavior mirrors the backend validation (`q` is 2–100 chars after
 * trim): a one-character submit is ignored, and an empty submit exits
 * search mode, so clearing the input and pressing Enter is a natural way
 * back to the feed. Navigation uses `router.replace` — a search is a view
 * state of the same page, not a new destination in the history stack. */
export function CommunitySearchBox() {
  const { dictionary } = useI18n()
  const router = useLocalizedRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const urlQuery = searchParams.get("q") ?? ""
  const [value, setValue] = useState(urlQuery)
  const [syncedUrlQuery, setSyncedUrlQuery] = useState(urlQuery)

  // The input follows the URL query whenever it changes outside typing:
  // direct loads prefill it, the results header's clear action resets it,
  // and both visible/hidden copies of the box stay consistent. This is the
  // render-time adjustment pattern (React docs, "You Might Not Need an
  // Effect") — no effect, no extra committed render.
  if (urlQuery !== syncedUrlQuery) {
    setSyncedUrlQuery(urlQuery)
    setValue(urlQuery)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const trimmed = value.trim()
    const params = new URLSearchParams(searchParams.toString())

    if (trimmed.length === 0) {
      if (!params.has("q")) return
      params.delete("q")
    } else {
      if (trimmed.length < COMMUNITY_SEARCH_QUERY_MIN_LENGTH) return
      params.set("q", trimmed)
    }

    const query = params.toString()
    router.replace(query ? `${pathname}?${query}` : pathname)
  }

  return (
    <form
      role="search"
      onSubmit={submit}
      className="flex h-11 items-center gap-2 rounded-full bg-card px-4 transition-shadow focus-within:ring-2 focus-within:ring-gold/70"
    >
      <button
        type="submit"
        aria-label={dictionary.community.searchSubmit}
        className="flex size-6 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
      >
        <Search className="size-4" aria-hidden="true" />
      </button>
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        maxLength={COMMUNITY_SEARCH_QUERY_MAX_LENGTH}
        autoComplete="off"
        placeholder={dictionary.community.searchPlaceholder}
        aria-label={dictionary.community.searchPlaceholder}
        className="min-w-0 flex-1 bg-transparent text-[14px] text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
      />
    </form>
  )
}
