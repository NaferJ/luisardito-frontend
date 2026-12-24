# Changelog releases

This directory is the canonical localized, consumer-facing release history.
GitHub Releases are technical artifacts. Keep them consistent with this copy,
but they do not need to repeat the localized text word for word.

## Versioning and release policy

- Use normal Semantic Versioning (`major.minor.patch`) only. Never use
  four-part versions such as `2.3.1.101`.
- Treat published tags/releases as immutable. Never move a tag, reuse a version,
  or add newer commits under an already published version. Release notes may be
  edited only for typos or clarity, never to make an old version represent
  newer work.
- Batch related consumer-visible work into a planned release instead of creating
  a separate version for every small merge. Use the target-version Linear
  milestone to group the issues whose PRs ship in that batch.
- Use a patch version for small fixes/polish batches, a minor version for feature
  batches, and a major version only for large product-level changes.
- A batch-member PR does not bump `package.json`, the lockfile, or changelog
  content. The final release PR for the batch does all three and summarizes the
  merged changes in consumer-facing language.
- Because `main` deploys continuously, batch-member changes may reach production
  before the release PR publishes the version; plan batches with that in mind.
- Urgent or standalone changes may ship as their own patch release.
- Create the GitHub tag/release only after the release PR merges, targeting the
  exact resulting `main` commit. Never tag before merge.

## Adding a release entry

1. Create `vX.Y.Z.ts` from the template below.
2. Import it in `index.ts` and add it to the `releases` array. Keep imports and
   array entries chronological from oldest to newest for readability; the UI
   sorts releases newest-first at runtime.
3. Set `date` to the release date shown to users in `YYYY-MM-DD` format.
4. Bump the version consistently in `package.json` and `package-lock.json` in
   the same final release PR. Do not run plain `npm install` on Windows just to
   update the lockfile; edit the locked version fields or regenerate the lockfile
   with the documented Linux-container workflow.
5. Write for users, not implementers. Avoid file names, PR numbers, internal
   refactors, dependency details, and implementation jargon unless they change
   something the user can see or do.
6. Combine related small changes into meaningful user outcomes. Omit purely
   internal/tooling work from the consumer changelog.
7. Keep `title` to one concise sentence. Write natural localized copy in both
   English and Spanish; do not leave placeholder or untranslated text.
8. Use `fixed` for corrected broken behavior, `added` for new user-facing
   capability, and `improved` for meaningful refinement of existing behavior.
   The UI groups rows in fixed → added → improved order.
9. Normally omit `compareFrom`; the page derives it from the next older release.
   Set it only for exceptional cases, such as v2.0.0 comparing against the
   repository's initial commit.
10. After the release PR merges, create the GitHub tag/release at the exact
    resulting `main` commit and use concise English release notes.

## Release-file template

```ts
import type { ChangelogRelease } from "./types"

const release: ChangelogRelease = {
  version: "vX.Y.Z",
  date: "YYYY-MM-DD",
  title: {
    en: "One concise user-facing sentence.",
    es: "Una frase concisa orientada al usuario.",
  },
  changes: [
    {
      type: "fixed",
      text: {
        en: "What problem went away for the user.",
        es: "Qué problema desapareció para el usuario.",
      },
    },
    {
      type: "added",
      text: {
        en: "What the user can now do.",
        es: "Qué puede hacer ahora el usuario.",
      },
    },
    {
      type: "improved",
      text: {
        en: "What now feels clearer, faster, or easier.",
        es: "Qué ahora resulta más claro, rápido o fácil.",
      },
    },
  ],
}

export default release
```

Keep only the change rows that apply to the release.

## GitHub Release notes template

Use concise English notes. Omit sections with no entries, keep the fixed → added
→ improved order, and end with the compare link.

```md
<One-sentence English summary matching the release title.>

### Fixed

- <User-facing fix.>

### Added

- <User-facing addition.>

### Improved

- <User-facing improvement.>

**Compare changes:** https://github.com/NaferJ/luisardito-frontend/compare/vPREVIOUS...vX.Y.Z
```
