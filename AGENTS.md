<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Luisardito Frontend

Next.js 16 (App Router) frontend for the Luisardito site. React 19, Tailwind CSS v4, strict TypeScript, ESLint 9. Production runs as a Docker container on the production server behind nginx/Cloudflare. The app owns UI plus a small set of route handlers for OAuth and backend proxying; it has no database or CMS. It consumes a separate backend (`luisardito-shop-backend`, read-only).

See `.devin/rules/luisardito-frontend.md` for full code conventions and rules.

## Project map

- `src/app/` — App Router pages, layouts, server actions, and thin route handlers
- `src/components/` — shared UI; feature-specific shop and admin components live in subdirectories
- `src/lib/` — API clients, authentication, data mapping, and shared utilities
- `src/types/` — backend response and application types
- `src/content/changelog/` — typed consumer-facing release notes
- `.ai/` — project context and historical implementation notes; the GitHub board is the live backlog

## Task-aware reading

- Before changing Next.js behavior, read the relevant guide in `node_modules/next/dist/docs/` as required above.
- For a route or page, read its `src/app/` entry plus the components and `src/lib/` modules it imports.
- For API or data-shape work, inspect the shared client and types first; verify mismatches against the read-only backend instead of masking them here.
- For visual changes, inspect `src/app/globals.css` and neighboring components so the existing grayscale/gold system and responsive patterns stay consistent.
- For consumer-visible changes, check the issue milestone, `package.json`, and `src/content/changelog/` before deciding whether a version bump and release note are required.

## Changelog and releases

Detailed authoring instructions and the copy-ready release template live in
`src/content/changelog/README.md`. House rules:

- Use normal Semantic Versioning (`major.minor.patch`) only. Never use
  four-part versions such as `2.3.1.101`.
- Treat published tags/releases as immutable. Never move a tag, reuse a version,
  or add newer commits under an already published version. Release notes may be
  edited only for typos or clarity, never to make an old version represent
  newer work.
- Batch related consumer-visible work into a planned release instead of creating
  a separate version for every small merge. Use the target-version Linear
  milestone to group the issues whose PRs ship in that batch.
- Use a patch version for small fixes/polish batches, a minor version for
  feature batches, and a major version only for large product-level changes.
- A batch-member PR does not bump `package.json`, the lockfile, or changelog
  content. The final release PR for the batch does all three and summarizes the
  merged changes in consumer-facing language.
- Because `main` deploys continuously, batch-member changes may reach production
  before the release PR publishes the version; plan batches with that in mind.
- Urgent or standalone changes may ship as their own patch release.
- Create the GitHub tag/release only after the release PR merges, targeting the
  exact resulting `main` commit. Never tag before merge.

## Commands

- `npm run dev` — dev server (the user runs this; AI should not)
- `npm run build` — production build
- `npm run lint` — ESLint
- `npm ci` — install dependencies **exactly as locked** (use this locally instead of `npm install`)
- `npm run start` — serve the production build (after `npm run build`)

### Windows / cross-platform lock file note

CI runs on `ubuntu-latest`. Some dependencies have platform-specific optional dependencies. **`npm install` on Windows silently drops the Linux-only optional dependency entries from `package-lock.json`**, which then breaks `npm ci` in CI with `Missing: ... from lock file` errors.

Rules to avoid this:
1. **Never run plain `npm install` on Windows** after the lock file is correct — it rewrites the lock and strips Linux entries. Use `npm ci` for routine local installs instead; it only reads the lock, never rewrites it.
2. **When adding/updating a dependency**, regenerate the lock file in a Linux container so both platforms' optional deps are recorded:
   ```powershell
   docker run --rm -v "${PWD}:/app" -w /app node:22 sh -c "npm install --no-audit --no-fund"
   ```
   Then run `npm ci` locally (Windows) to install from the corrected lock without touching it again.
3. Verify before pushing: `docker run --rm -v "${PWD}:/app" -w /app node:22 sh -c "rm -rf node_modules && npm ci"` should succeed with no errors — this exactly mirrors CI.

## Environment

All env vars are `NEXT_PUBLIC_` (inlined into the client bundle at build time). See `.env.example` for the full list with safe placeholders. Key vars:

- `NEXT_PUBLIC_API_URL` — backend API base URL (default `http://localhost:3001`)
- `NEXT_PUBLIC_API_TIMEOUT` — request timeout in ms (default `10000`)
- `NEXT_PUBLIC_APP_NAME` — display name (default `Luisardito`)
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` / `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` — unsigned image uploads
- `NEXT_PUBLIC_UMAMI_WEBSITE_ID` / `UMAMI_UPSTREAM` — self-hosted Umami analytics; when the website ID is set at build time the tracker is embedded and `/u/*` rewrites proxy to the upstream (repo variables, not secrets)
- Kick OAuth vars are documented for completeness but the actual OAuth flow runs on the backend

In production these are supplied as Docker build args from GitHub secrets (`FRONTEND_API_URL_PROD`, `CLOUDINARY_CLOUD_NAME_PROD`, `CLOUDINARY_UPLOAD_PRESET_PROD`) and written to the server's `$HOME/.env.luisardito-frontend.production` file at deploy time.

## Backend dependency

This frontend consumes the `luisardito-shop-backend` API (running locally on port 3001 via Docker). The backend repo is at `C:\Users\NaferJ\Projects\Private\luisardito-shop-backend` — **read-only, do not modify**. If a data-shape mismatch is found, it is a backend bug and must be fixed there, not worked around silently in the frontend.

## Issue tracking (Linear)

The backlog lives in Linear — workspace `NaferJ`, team key `NAF`, project `luisardito`. Issues are created in Linear only, never on GitHub. Follow the global workflow in the user's `AGENTS.md` ("Issue tracking (Linear)") and the `new-issue` skill.

- Exactly one category label per issue: `feature` `bug` `ops` `content` `tooling`. Priority uses Linear's native field. Sprints are Linear cycles — `sprint-N` labels are retired.
- Every issue is assigned to `NaferJ` at creation — solo project, no unassigned tickets.
- Branch names embed the lowercase issue id (e.g. `feat/naf-24-short-slug`). Use `prepare-pr` and write `Closes NAF-N` in the PR body for completed work or `Refs NAF-N` for partial work. Linear handles review and merge transitions.
- PRs are assigned to `NaferJ` and carry the same category label as the linked issue.
- The GitHub Issues tab stays enabled for external reports only — check Linear for a matching or synced ticket before filing, then close the original with a link.

### Milestones

Milestones group PRs toward a **release version** (e.g. "v2.1.0"). They are NOT the same as cycles:

- **Cycle** = time box ("what am I working on this cycle")
- **Milestone** = release target ("what version does this ship in")

Only create a milestone when shipping a version with consumer-visible changes. Tooling/ops/internal cycles get NO milestone.

### Project updates

Use Linear project updates for high-level health reports — one when a cycle starts, one when it ends, plus exceptions (at risk, major milestone shipped). Each has a health status (on track / at risk / off track) and a short Markdown message. Not every session.

### Issue templates

Templates in `.github/ISSUE_TEMPLATE/` (`feature.md`, `content.md`, `tooling.md`) remain the structural reference for a well-written issue — use them when drafting Linear issue descriptions.
