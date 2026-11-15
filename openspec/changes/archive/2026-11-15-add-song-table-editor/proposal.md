# Proposal

## Why

Song pack updates are hand-edited in `public/songs.json`. The Config tab can only replace the whole list with an uploaded file or show a 3-song random preview. An in-app table editor lets the maintainer, or any user with stale data, edit songs, try them in the randomizer, and export the resulting JSON to commit. That serves the "self-service over waiting" principle.

Today the upload replaces the active list with no review, and the editor would add a second path that does have one. Routing both through the same draft gives one way to change the list and one review step.

## What Changes

- New song table on the Config tab, replacing the Library Preview panel and the upload zone. It shows the active list read-only under a toolbar with song count, source, Import, Export, Edit and Reset.
- Edit starts a draft with inline cell editing, add row and delete row. The draft is kept in its own browser storage key and survives reload. It never touches the active list until Apply.
- **BREAKING** Upload becomes Import. A `.json` file loads into a draft instead of replacing the active list immediately. Rules for opening a draft from a file:
  - Only file type and JSON-array-of-objects shape are checked on import.
  - Field errors surface at Apply, so a file that breaks the new rules can be fixed in the grid instead of being rejected.
  - Importing over a draft with changes asks first.
- Apply validates the whole draft. A failure names the row and field. On success a review step shows added, changed and removed songs plus the resulting JSON, with Export. Confirming writes the draft as the custom override, which other windows pick up.
- Discard asks for confirmation only when the draft has changes.
- The toolbar Export downloads the active list. A draft is exported from the review step, so only validated drafts are exported. The output is in `songs.json` shape: no `id`s, fixed key order, sorted by `sortNumber`.
- Reset asks for confirmation and is disabled while drafting.
- After Apply, the source label reads "custom : <imported file name>" or "custom : edited".
- **BREAKING** Song entry validation gets stricter for every source (bundled, stored override, Apply):
  - `access` must be `free` or `paid`
  - all four charts are required, as integers from 1 to 19
  - `sortNumber` must be a unique integer
  - title slugs must be unique
  - `artists` must not be empty
  - each album code maps to one album name

  A stored override that fails the new rules falls back to the bundled list, which is the existing fallback. The bundled list already passes.

- Song IDs no longer get the artist-suffix fallback for duplicate titles, because duplicate titles are now rejected.
- No new dependencies.

## Capabilities

### New Capabilities

- `song-editor`: covers
  - the table view of the active song list and its toolbar
  - the draft lifecycle: edit, import, persist and discard
  - cell editing rules
  - Apply with review
  - JSON export

### Modified Capabilities

- `song-library`:
  - Song entry validation is tightened.
  - Library preview and upload are removed; import moves to `song-editor`.
  - Reset asks for confirmation and is disabled while drafting.
  - Song ID assignment no longer covers duplicate titles.
  - Song list changes come from Apply and Reset.
- `lane-cover`: the lane cover reloads its song list when another window applies or resets the list (upload no longer exists).

## Impact

- `src/services/songService.ts`: stricter validation, a save path for Apply, file parsing for Import, export serialization.
- `src/stores/songStore.ts`: source label state moves here from `SongUploadPanel`.
- `src/types/song.ts`: `charts` becomes `Record<Difficulty, number>` (no longer `Partial`).
- `src/components/config/`: `SongPreviewPanel.vue` and `SongUploadPanel.vue` are removed, a song table component is added, and `ConfigTab.vue` is updated.
- `DESIGN.md` describes the dashed upload zone and Shuffle, which go away. It needs a text-input and table entry.
- Custom overrides already in users' browsers that break the new rules silently fall back to the bundled list.
- Desktop only, like the rest of Config.
