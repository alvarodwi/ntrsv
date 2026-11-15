# Tasks

## 1. Data rules and service

- [x] 1.1 Change `Song.charts` to `Record<Difficulty, number>` in `src/types/song.ts` and drop the `rating as number` cast in `randomizerStore`; verify `yarn build` type-checks.
- [x] 1.2 Tighten `invalidField` in `songService.ts`: `access` enum, non-empty `artists`, exactly four integer charts from 1 to 19, integer `sortNumber`. Verify with a node one-off that each song-library validation scenario fails on the named field.
- [x] 1.3 Add the list pass to `validateSongs`: unique title slug, unique `sortNumber`, album code maps to one name, error naming the later entry. Verify the duplicate-title, duplicate-sort-number and album scenarios, and that bundled `public/songs.json` passes.
- [x] 1.4 Add `setCustomSongs(raw)` (validate, save, normalize) and `parseSongsFile(file)` (extension, JSON, array of objects only), and delete `loadSongsFromFile`. Verify with a node one-off that `parseSongsFile` rejects `.txt`, an object and `[1]`, and accepts an array with a song missing `charts`.
- [x] 1.5 Add `toSongsJson(songs)` (strip `id`, known key order then extra keys, sort by `sortNumber`, 2-space JSON). Verify that `toSongsJson` of the bundled list, run through `prettier --parser json`, is identical to `public/songs.json`.

## 2. Store state

- [x] 2.1 Move `overrideName` into `songStore.sourceName` (reset and page load clear it). Verify that the source label shows "custom : override.json" after a reload with an override stored.
- [x] 2.2 Add `useSongDraftStore` with `rows` and `origin` persisted via `useStorage` (object serializer, key `ntrsv-songs-draft`), `isDrafting`, `isDirty`, and `start` / `startFrom(raw, origin)` / `addRow` (max `sortNumber` + 1, access free) / `deleteRow` / `discard`. A non-array stored value means no draft. Verify in devtools that the draft survives a reload and that editing it does not reload the lane cover.
- [x] 2.3 Add `apply()`, which calls `setCustomSongs` on the rows' `song` objects, `songStore.setSongs(result, true)`, sets `sourceName = origin ?? 'edited'` and clears the draft, plus a `diff()` getter (added, removed, changed by ID via `toSongsJson`). Verify that a validation error surfaces as `Song N: invalid <field>` and leaves the active list unchanged.

## 3. Config UI

- [x] 3.1 Create `SongTable.vue` with a viewing toolbar (count and source on a dot leader; Import, Export, Edit, Reset) and a read-only ruled grid sorted by `sortNumber`, with chart headers in difficulty colors, tabular figures and `overflow-x-auto`. Verify it lists all 87 bundled songs and shows "87 songs".
- [x] 3.2 Add draft mode: a purple draft toolbar (origin, change count, Add row, Discard, Apply inked solid) and cell inputs:
  - title, with a rename warning when the slug differs from `baseId`
  - artists and tags, committed on `change`, with a tags `<datalist>`
  - an album select with "new album…" code and name inputs
  - the FREE/PAID toggle
  - chart and sort number inputs
  - add row and delete row

  Missing or malformed values render empty. Add the `shortcut:` comment on the comma split. Verify each song-editor field scenario by hand.

- [x] 3.3 Add Import: an outline button wrapping a visually hidden file input, then `parseSongsFile` → `startFrom`, with `confirm()` when a dirty draft is open and a coral alert on rejection. Verify the five import scenarios, including the file with a missing EXPERT chart being fixed in the grid and then applied.
- [x] 3.4 Add Apply: on failure, show a coral alert naming the row and mark the row. On success, open a `<dialog>` review with the added, changed and removed lists, the JSON preview, Export, Confirm and Cancel. Verify the confirm, imported-draft label and cancel scenarios.
- [x] 3.5 Add Discard (`confirm()` only when `isDirty`), the toolbar Export (Blob download of the active list, hidden while drafting) and Reset (`confirm()`, disabled while drafting or with no override). Verify both discard scenarios, the Reset scenarios, and that the exported bundled list matches `songs.json` after `yarn format`.
- [x] 3.6 Update `ConfigTab.vue` (new description copy, `SongTable` full width) and delete `SongPreviewPanel.vue` and `SongUploadPanel.vue`. Verify that keyboard-only use reaches Import, Edit, every cell and Apply in order.
- [x] 3.8 Turn Add row into bulk add: `window.prompt` for a count (default 10, whole number 1 to 50), `addRows(count)` with consecutive sort numbers, first row free and the rest paid, focus on the first new title. Verify the three add-rows scenarios in the browser.
- [x] 3.7 Update `DESIGN.md`:
  - remove the upload zone and Shuffle
  - Shapes: the dashed border no longer exists
  - add the song table, the toolbar modes and the inked Apply button

  Verify no remaining mention of "upload zone" or "Shuffle".

## 4. Integration

- [x] 4.1 With the main page and lane cover open together: pick a song, delete it in a draft and confirm Apply, then verify that both windows clear the pick. Repeat with a second main tab and verify it reloads.
- [x] 4.2 Run `yarn format && yarn lint && yarn check && yarn build` and verify all pass.

## Workflow follow-up

- Archive the change with `/openspec-archive-change` in the same PR, before merging.
- Optionally run an impeccable polish pass on the table inputs and dialogs.
