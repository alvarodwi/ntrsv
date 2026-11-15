# Tasks

No automated test suite exists. Verify each group with `yarn lint && yarn check && yarn build`
plus the stated manual check in `yarn dev`.

## 0. Setup

- [x] 0.1 Create branch `fix/fix-known-behavior-issues` from `main`, and verify with `git branch --show-current`

## 1. Song loading and validation (song-library)

- [x] 1.1 In `src/services/songService.ts`, add `validateSongs(raw: unknown[])` (design D7). It throws `Song <n>: invalid <field>` for title, artists, album, charts and tags. Verify by uploading a file whose third entry has no `album`: the error names song 3 and `album`
- [x] 1.2 Call `validateSongs` in `loadSongsFromFile` before `saveCustomSongs`, and in `loadCustomSongData` (where a failure returns `null`). Verify a rejected upload leaves `localStorage['ntrsv-songs-json-override']` unchanged, and that a manually stored invalid array loads the bundled list
- [x] 1.3 Change `loadSongs()` to return `{ songs, isCustom }`. Add `isCustom` state and a `load()` action to `src/stores/songStore.ts` (design D4). Verify that `yarn build` type-checks
- [x] 1.4 Call `songs.load()` once on mount in `src/pages/Home.vue`. Replace the direct load in `src/pages/LaneCover.vue` with `songs.load()`. Remove the mount loads from `FilterPanel.vue` and `SongUploadPanel.vue`. Verify in the Network tab that switching Randomizer and Config tabs never refetches `songs.json`
- [x] 1.5 Make `SongUploadPanel.vue` use `songs.isCustom` instead of local `customLoaded`. Reset calls `songs.load()`, and upload sets `songs` and `isCustom`. Verify the source label and Reset enablement for upload, reset and reload
- [x] 1.6 Add `onCustomSongsChange(cb)` (a `storage` event filtered by key or `key === null`) to `songService` (design D5). Call `songs.load()` from it in both pages. Verify that uploading in tab A updates the album and tag filters in tab B without a reload
- [x] 1.7 Make `SongPreviewPanel.vue` reshuffle when `songs.songs` changes. Verify the preview count updates after an upload in another tab

## 2. Single pick owner and empty pool (chart-randomizer, lane-sync)

- [x] 2.1 In `src/stores/randomizerStore.ts`, remove `selected` state and the channel post. `randomize()` returns `Candidate | null` and sets `noMatch` (design D1). Verify with `yarn build`
- [x] 2.2 Add `CLEAR_RESULT` to `src/types/laneEvent.ts`. Add `emitClear()` to `src/composables/useLaneSync.ts` and handle `CLEAR_RESULT` (set `selected = null`). Make `apply()` reset `randomizer.noMatch`. Verify with `yarn build`
- [x] 2.3 Update `RandomizerTab.vue`: a pick calls `lane.emitSelection()`, no pick calls `lane.emitClear()`, and `emitFilterSync` is no longer called. Verify in DevTools (a `BroadcastChannel('ntrsv-lane')` listener in another tab) that one pick logs exactly one `RESULT`
- [x] 2.4 Add the "No matches" state to `ResultPanel.vue` (`!selected && randomizer.noMatch`), with a hint to change the filters. Verify: filters that match nothing, then Randomize, show "No matches", and an open lane cover goes to "Standing By"

## 3. Live filter sync and page-level init (lane-sync, lane-cover)

- [x] 3.1 In `useLaneSync.init()`, add the deep filter watcher with the `lastApplied` echo guard. It posts `SYNC_FILTER` and resets `noMatch` (design D2). Set `lastApplied` in `applyFilter`, and remove `emitFilterSync`. Verify that a filter toggle on the main page logs one `SYNC_FILTER`, and that with two main tabs no ping-pong occurs (the message count stays at one per edit)
- [x] 3.2 In `useLaneSync.init()`, add the `songStore.songs` watcher that re-resolves or clears the pick (design D6). Verify that uploading a list without the current song drops the main page to "Ready to Randomize" and the lane cover to "Standing By"
- [x] 3.3 Move `lane.init()` from `RandomizerTab.vue` to `Home.vue` on mount (design D3). Verify that opening the lane cover while the main page shows the Config tab still delivers the pick and the filters
- [x] 3.4 In `LaneCover.vue`, remove the "Randomize from main page after changing filters" hint. Show "No charts match the current filters" in its place while `randomizer.noMatch`, and keep the pick. Verify by toggling a main filter that empties the pool, then pressing Randomize in the lane cover (the notice shows). Toggle the filter back and the notice clears

## 4. Integration check

- [x] 4.1 Open the main window and the lane cover together. Randomize from each window, edit filters in main and re-roll in the lane cover, empty the pool from each window, and upload and then reset a custom list. Verify every lane-cover and chart-randomizer scenario in the delta specs. Then run `yarn lint && yarn check && yarn build` clean

## Workflow follow-up

- Run `/openspec-archive-change` in the same PR before merging (CONTRIBUTING step 6).
- Commit with Conventional Commits (`fix:`) when asked.
