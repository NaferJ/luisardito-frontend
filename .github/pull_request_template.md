## Issue

<!-- Link the Linear issue this PR closes using the exact magic-word format.
     This drives the Linear review/merge automation. -->
Closes NAF-

## What

<!-- What does this PR change? Be concrete. For refactors, state it is behavior-preserving. -->

## Why

<!-- The problem/motivation. Link the related issue, ticket, or context if relevant. -->

## Scope / Non-goals

<!-- What this PR deliberately does NOT touch: pages, components, API contracts,
     env vars, routing. State the behavior-preserving guarantee here if it's a
     refactor or chore. -->

## Release impact

<!-- Batch-member PR for a planned consumer-visible release? Then: NO version
     bump and NO changelog entry here; name the target release/milestone instead.
     Final release PR for the batch? Then: version bump + changelog entry in
     src/content/changelog/. Pure tooling/internal/docs? Then: NO bump, NO
     changelog. Published tags/releases are immutable. State which and why. -->

## Verification (local gates — all must be green)

- `npm ci`
- `npm run lint`
- `npm run build`

## Merge checks (must pass before merge)

- CI

## Rollback

<!-- How to revert and why it's safe (e.g. single-commit revert, docs-only,
     no data/migration impact). -->
