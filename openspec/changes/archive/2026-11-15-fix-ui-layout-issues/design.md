# Design

## Context

See proposal.md for the item list. Most items are one-line fixes. Only the
difficulty color cleanup needs a design decision, because UnoCSS generates CSS only
for class names it finds as literal strings in scanned files.

Current color helpers (all `switch` on `diff.toLowerCase()`):

| File              | Helper                     | Classes per difficulty                                                       | Fallback              |
| ----------------- | -------------------------- | ---------------------------------------------------------------------------- | --------------------- |
| `FilterPanel.vue` | `difficultyFilterClass`    | active: `border-X bg-X/20 text-X`; idle: `border-X/20` + shared idle classes | neutral border        |
| `ResultPanel.vue` | `selectedDifficultyGlow`   | `bg-X/10`                                                                    | `bg-gold/10`          |
| `ResultPanel.vue` | `selectedDifficultyText`   | `text-X`                                                                     | `text-gold`           |
| `LaneCover.vue`   | `selectedDifficultyText`   | `text-X`                                                                     | `text-white`          |
| `LaneCover.vue`   | `selectedDifficultyCard`   | `border-X/30 bg-X/15 text-X`                                                 | white tints           |
| `LaneCover.vue`   | `selectedDifficultyButton` | `bg-X text-black hover:brightness-110`                                       | `bg-white text-black` |
| `LaneCover.vue`   | `difficultyGlowClass`      | `bg-X`                                                                       | `bg-white`            |

## Goals / Non-Goals

**Goals:**

- Each difficulty hex value appears once in the codebase.
- Each class combination appears once.
- Rendered output stays the same in both themes and in the lane cover.

**Non-Goals:**

- Changing any color, opacity, or the per-component fallbacks.
- Retyping the lane selection payload's `difficulty` from `string` (known issue 11).

## Decisions

### Theme colors under a `diff` namespace

Add `diff: { casual, normal, hard, expert }` to `theme.colors` in `uno.config.ts`,
which gives classes like `text-diff-casual` and `bg-diff-hard/15`.

- Why a namespace: a bare `normal` color would sit next to existing utilities such as
  `font-normal` and `leading-normal`, and `text-normal` reads like a font size. The
  `diff-` prefix avoids any clash and is easy to grep.
- Alternative: CSS custom properties per element (`style="--diff: …"`) with
  `text-[var(--diff)]`. Rejected because opacity modifiers on arbitrary `var()`
  colors are unreliable in presetWind3, and it moves color out of the theme.

### One literal class map in a `.ts` module

New `src/utils/difficultyClasses.ts` exports
`difficultyClasses: Record<Difficulty, { text, softBg, solidBg, card, button, filterOn, filterOff }>`
with every class string written out literally. Components look up
`difficultyClasses[diff as Difficulty]?.<variant> ?? <their current fallback>`.

- Why literal strings: template-built names such as `` `text-diff-${d}` `` are not
  found by UnoCSS's extractor. Generating them would need a safelist kept in sync by
  hand.
- Scanning: UnoCSS's Vite plugin skips plain `.ts` files by default. The module starts
  with the `// @unocss-include` magic comment so it is scanned. If the build shows the
  classes are missing, fall back to adding the file to `content.pipeline.include`.
- Lookup key: the map is keyed by the upper-case `Difficulty` values from
  `DifficultyList`, so the `.toLowerCase()` switches go away. Fallbacks stay at the
  call sites because they differ per component.
- Alternative: a Vue component or composable. Rejected because seven class lookups
  don't need reactive state or a component.

### Reset button

Add `relative` to the filter panel's `<section>`. Today the absolutely positioned
Reset wrapper is placed against the section only because `backdrop-blur-md` creates a
containing block. Declaring `relative` keeps that box if the blur is ever removed. The
button stays in the same place.

### Version and manifest

- The mobile header uses the existing `version` constant (`__APP_VERSION__`) that the
  footer already uses.
- In `site.webmanifest`, set `name`/`short_name` and change icon `src` values to
  relative paths (`web-app-manifest-192x192.png`). Manifest URLs resolve against the
  manifest's own URL, and Vite already rewrites the `<link rel="manifest">` href to
  include the base path. The `--base /sub/` test build confirmed that.

## Risks / Trade-offs

- [A class in the map is not generated, so a difficulty shows without color] →
  After building, grep the built CSS for each `diff-*` class used, and check each view
  by eye in both themes and in the lane cover.
- [Lane payload `difficulty` is a plain `string`, so a lookup can miss] → The `?.` plus
  per-site fallback matches today's `default:` branch behavior.
