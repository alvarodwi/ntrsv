# Design

## Context

Styling is UnoCSS utility classes inline in the Vue templates, with colors in `uno.config.ts` (`theme.colors`) and difficulty class strings in `src/utils/difficultyClasses.ts`. Fonts come from `presetWebFonts` with the local processor, which downloads Google fonts into `public/assets/fonts`. Motion uses `motion-v`. There is no component library and no test suite; verification is by hand in the browser. The visual direction (the Songbook) is recorded in `.impeccable/surfaces/src-pages-home-vue.md` and the chosen sketch is `.impeccable/mocks/decision/assigned.html`.

## Goals / Non-Goals

**Goals:**

- One coherent look across `#/` and `#/lane`, in light and dark.
- Keep every color value picked from the game UI; only how and where they are used changes.
- Text meets WCAG AA contrast in both themes.

**Non-Goals:**

- No new features, such as pool counts, history or keyboard shortcuts.
- No change to stores, services, composables or types.
- No new component library or CSS framework.

## Decisions

- **Restyle in place, no new components.** Templates keep their structure and logic; only classes and markup wrappers change. The one structural move is the Randomize button from `RandomizerTab.vue` into the result column. It stays in `RandomizerTab.vue` (which owns `randomize()` and the lane emit) and the grid is rearranged so it sits under `ResultPanel`. Moving it into `ResultPanel` was rejected because that would split the randomize and emit logic across components.
- **Archivo variable font with width axis.** Set through `presetWebFonts` as `{ name: 'Archivo', weights: ['100..900'], widths: ['62..125'] }`. The installed provider builds `Archivo:wdth,wght@62..125,100..900`, and the local processor self-hosts it. Condensed numerals use `font-stretch`. Keeping Funnel was rejected: it carries the current generic look and has no width axis for the songbook's condensed numerals.
- **Semantic color tokens for paper and ink.** Add `paper`/`ink` style tokens (light: cream on charcoal; dark: charcoal on cream) and rules as ink at low opacity. Existing named colors (`gold`, `purple`, `coral`, `diff.*`) keep their exact values. If a color fails contrast as text (gold, diff-casual and diff-normal on cream), it is used as a fill or rule, or as text only at large display sizes, and never as small text.
- **Album thumb-index tabs.** These are the existing album toggles (`<button>` with `aria-pressed`), rendered as a vertical strip on the filter column's outer edge at `md` and up, and as a horizontally scrolling row below `md`. Each tab is a sticky note in a pale palette tint (gold, coral, sage, purple), and a selected tab deepens to its full tint with an ink border. Albums have no color in the data, so colors cycle by position in the album list (`src/utils/albumNoteClasses.ts`): neighbors never match, and an album keeps its color while packs are appended to `songs.json`. Tints stay pale, never full strength, so they can't read as difficulty colors or as Randomize. The duplicate album chip list is removed.
- **Mobile pinned Randomize.** `position: sticky; bottom: 0` on a full-width bar at the end of the Randomizer column on mobile, with bottom padding plus `env(safe-area-inset-bottom)`. Sticky was chosen over `fixed` because it keeps the button in flow, so the last filters can never be hidden under it.
- **Lane cover band.** The blurred `AnimatePresence` glow is replaced by a solid band in the difficulty color on the card's edge plus a rule. The background stays `#0d0d0f`.
- **Motion.** Keep the existing short entry fade for a new pick and the standby pulse. Remove the infinite background haze. Hover and press use a 1-2px translate only, with no scale or shadow growth. Honor `prefers-reduced-motion`.

## Risks / Trade-offs

- [Gold and some difficulty colors are low contrast on cream] → Use them only as fills, rules or large numerals; small labels use ink. The detector checks this after the build.
- [Many album codes overflow the vertical tab strip] → The strip scrolls inside its column, and tabs have a minimum height.
- [Font change shifts layout widths] → Verify at 1440, 1024, 768 and 390 widths in both themes.
- [Lane cover at 640x160 has little room] → Keep its content height at or below the current one; verify with the popup open beside the main window.

## Migration Plan

Visual-only deploy from `main` via Netlify. Rollback is a revert of the merge commit. No stored data changes.
