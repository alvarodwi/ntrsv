# Proposal

## Why

The baseline known-issues list still has its "dead or half-wired code" items (9-12),
the rating-bounds duplication (14) and a stale README count (18). The access filter
is the main one. It has state, a toggle action and a Reset line, but its UI is
hidden behind `v-if="false"`, candidate selection ignores it, and lane sync doesn't
carry it. It was left that way because every free song is in the `TTS` album, so a
free/paid split added nothing. Making it useful now means linking it to the album
chips, so turning off paid songs also clears out the albums that would only match
paid songs. The rest is cleanup that makes later changes less risky.

## What Changes

- **Finish the access filter (#9).** The filter panel shows an Access section with
  FREE and PAID chips, in the slot where the hidden block sits now (after Rating,
  before Albums).
  - FREE is always on and can't be toggled.
  - PAID is on by default. Turning it off removes paid songs from the pool.
  - While PAID is off, album chips whose songs are all paid are disabled. Turning
    PAID off also deselects those albums. Turning it back on doesn't reselect them.
  - Tag chips are not affected.
  - PAID off counts as a non-default filter: it shows Reset, and Reset turns PAID
    back on.
  - The setting goes into the filter snapshot, so lane sync carries it and the lane
    cover's own Randomize respects it.
  - The default pool doesn't change, because PAID starts on.
- **Store getters replace recomputation (#10).** The filter panel uses the song
  store's `allTags` / `allAlbums` getters instead of computing its own copies.
- **Typed lane channel (#11).** The selection payload `difficulty` is typed
  `Difficulty`. Code sends and receives through typed helpers built on `LaneEvent`.
  No raw `postMessage` / `onmessage` calls remain, and the messages on the wire are
  unchanged apart from the new snapshot field.
- **Remove Vite template leftovers (#12).** Delete `src/style.css` and
  `src/assets/{hero.png,vite.svg,vue.svg}`. Nothing imports them.
- **One source for rating bounds (#14).** The bounds 1 and 19 become shared
  constants. The store defaults, Reset, the active-filter check and both sliders all
  use them. Each slider writes once through its store action instead of through both
  `v-model` and `@input`. The active-filter check moves into the filter store.
- **README song count (#18).** Update "35 songs" to the bundled count (87) and
  update the "valid per" date.

## Capabilities

### New Capabilities

<!-- none -->

### Modified Capabilities

- `song-filtering`: replaces "Access filter is not exposed" with a working access
  filter. The filter also disables paid-only albums and deselects them. It joins the
  AND combination and the Reset rules.
- `lane-sync`: the `SYNC_FILTER` snapshot gains an `includePaid` field.

## Impact

- Code: `src/stores/filterStore.ts`, `src/stores/songStore.ts`,
  `src/stores/randomizerStore.ts`, `src/components/randomizer/FilterPanel.vue`,
  `src/composables/useLaneSync.ts`, `src/services/channel.ts`,
  `src/pages/LaneCover.vue`, `src/types/{laneEvent,filterSnapshot}.ts`, `README.md`.
- Deleted: `src/style.css`, `src/assets/`.
- Protocol: `SYNC_FILTER` payload gains `includePaid`. Both windows come from the
  same deploy, so no compatibility handling is needed.
- No new dependencies, and no changes to `songs.json` or the upload format.
