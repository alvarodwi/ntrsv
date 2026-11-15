# Proposal

## Why

The main page and lane cover look like a generic template: frosted cards nested three deep, a pill on every control, a blurred gold blob behind everything. Nothing about it says rhythm game or song selection. This change gives both routes one distinct look, "the Songbook", modelled on a karaoke songbook, while keeping the colors picked from the game UI, both themes, and all current behavior.

## What Changes

- Restyle `#/` and `#/lane` in the Songbook look: paper and ink grounds, ruled lines instead of cards and shadows, dot leaders, square corners, Archivo with condensed, tabular numerals. The frosted glass, gradient blob and pill shapes are removed.
- Desktop header becomes a ruled top bar: wordmark left, Randomizer and Config tabs, "Use Lane Cover" and the theme toggle right.
- The Randomize button moves from above the panels to a full-width bar that closes the result column, under the difficulty row.
- Album toggles render as thumb-index tabs along the edge of the filter column (desktop) and as a horizontal tab row (mobile).
- Mobile: the theme toggle joins the mobile header, and Randomize is pinned to the bottom of the viewport.
- Theme toggle moves from a fixed bottom-right button into the header (sun and moon icons kept).
- Lane cover active state shows the difficulty as a colored ruled band instead of a soft background glow.
- Fonts: Funnel Display and Funnel Sans are replaced by Archivo.

Unchanged: all randomizer, filter, sync, library and theme-persistence behavior; tab colors (Randomizer gold, Config purple); mobile header text and version; lane cover opacity, standby text and pulse, size and position.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `app-shell`: desktop header layout and the Randomize position; mobile header gains the theme toggle and a pinned Randomize control.
- `theme`: the toggle's location moves from fixed bottom-right into the page header.
- `lane-cover`: the active state's difficulty glow becomes a colored ruled band.

## Impact

- Code: `src/pages/Home.vue`, `src/pages/LaneCover.vue`, `src/components/randomizer/*`, `src/components/config/*`, `src/utils/difficultyClasses.ts`, `uno.config.ts`.
- Fonts: new self-hosted Archivo files under `public/assets/fonts` (via the existing UnoCSS web-fonts local processor); old Funnel files dropped.
- Docs: `DESIGN.md` and `.impeccable/design.json` are regenerated after the build.
- No data, routing, storage or BroadcastChannel changes.
