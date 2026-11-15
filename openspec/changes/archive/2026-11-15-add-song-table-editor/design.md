# Design

## Context

- `songService.ts` owns the override pipeline. `validateSongs` checks entries, `saveCustomSongs` writes the override key, `normalizeSongs` adds IDs, and `loadSongsFromFile` chains all three for upload.
- `onCustomSongsChange` reloads other windows on a `storage` event for the override key only. A separate draft key therefore never triggers a reload.
- `useLaneSync` already watches `songStore.songs` and re-resolves or clears the current pick by ID. Same-window pick clearing after Apply comes from that watch with no new code. The lane cover reloads from the existing `storage` listener.
- `overrideName` is a ref local to `SongUploadPanel`, so the label "edited" can't be set from outside that component.
- The current Config tab gives a 224px dashed upload zone and a 3-song preview equal weight in two columns. Upload is a rare action and the preview shows 3% of the data. The table makes the preview redundant. Moving upload into the draft makes the zone a toolbar button.
- Config is desktop only. No new dependency is allowed; `@vueuse/core` is already installed.

## Goals / Non-Goals

**Goals:**

- One validator for every source.
- One path that changes the active list to a custom one: draft, then review, then Apply. Edit and Import both lead into it. Reset is the only other mutation, and it clears the override.
- An editor state that can't leak transient fields into the saved or exported JSON.

**Non-Goals:**

- Album rename across all rows.
- Drag-to-reorder.
- Undo history.
- Cross-window draft sync.
- Column sort or filter controls.
- Mobile layout.
- A new text-input visual language. Plain inputs on ruled cells for now; a later impeccable pass refines them.

## Decisions

### Validation stays in `songService`, split into entry and list checks

`invalidField(song)` gains the following checks:

- `access` enum
- non-empty `artists`
- exactly four integer charts from 1 to 19
- integer `sortNumber`

A new list pass in `validateSongs` tracks seen title slugs, sort numbers and the album code-to-name map, then throws `Song N: invalid <field>` for the later entry. That keeps the existing error format the upload UI already shows.

- _Alternative:_ a separate editor validator. Rejected because upload and editor would disagree (proposal).

### `setCustomSongs(raw): Song[]` is the single save path

It validates, saves the override and returns the normalized songs. Only the editor's confirm step calls it, followed by `songStore.setSongs(result, true)`. `loadSongsFromFile` is deleted.

### Import opens a draft; `parseSongsFile(file)` checks shape only

`parseSongsFile` checks the `.json` extension, `JSON.parse`, array, and that every entry is an object. It returns the raw entries. `draft.startFrom(raw, origin)` wraps them as rows with `baseId` = the ID `normalizeSongs` would give them, so the rename warning and diff behave as with Edit.

Field validation is deferred to Apply on purpose. The stricter rules would otherwise reject older files outright. Loading them into the grid shows exactly which cells to fix.

Cells render missing or wrong-typed values as empty. Display goes through the same accessors used for new rows: arrays are joined, everything else non-matching shows `''`. Editing writes the right type.

- _Alternative:_ keep upload as an immediate replace. Rejected because it skips review and needs its own disabled-while-drafting rule. It's also the one path where a bad list reaches other windows without the user seeing a diff.

### `toSongsJson(songs): string` is the single serializer

It drops `id`, orders the known keys first and puts the rest after, sorts by `sortNumber`, and uses `JSON.stringify(_, null, 2)`. Export uses it. Dirty checking and the review diff use it per song as the comparison key, so "changed" means "would serialize differently". Arrays come out one item per line, and the repo's Prettier collapses them on `yarn format`.

### Draft lives in a Pinia store persisted with `useStorage`

`useSongDraftStore` holds:

- `rows: { key, baseId, song }[] | null` in `useStorage('ntrsv-songs-draft', null, localStorage, { serializer: StorageSerializers.object })`. A `null` default otherwise falls back to the string serializer.
- getters `isDrafting` and `isDirty`
- `origin: string | null` (the imported file name, `null` for Edit), persisted with the rows
- actions `start`, `startFrom(raw, origin)`, `addRows(count)`, `deleteRow`, `discard` and `apply`

Rows are a wrapper rather than raw songs. `key` (random UUID) keeps `v-for` stable while the title, and with it the ID, changes. `baseId` (the active ID at draft start, `null` for new rows) drives the rename warning. `song` is the raw object, so `apply` and export just map `rows` to `song`, and `key`/`baseId` can never reach the saved JSON. A stored draft that isn't an array is treated as no draft.

- _Alternative:_ a composable with local state. Rejected because the toolbar's Reset and Import state also needs `isDrafting` and `isDirty`.

### Cell commits

- **Artists and tags** bind to local text and commit on `change` (blur or Enter). They split on `,`, trim and drop empty entries. Parsing on every keystroke would eat a trailing comma mid-typing.
- **Tag suggestions** use a native `<datalist>`.
- **Number cells** are `type=number` and store `null` when empty. Validation then reports the field instead of the editor guessing a value.
- **Album** is a `<select>` of codes in the draft plus "new album…". That option reveals code and name inputs for the row.
- **Access** reuses the filter panel's FREE/PAID toggle classes.

### Review uses a native `<dialog>`; Discard, Reset and import-over-draft use `confirm()`

`showModal()` gives focus trapping and Esc to cancel for free.

The review computes the diff from `normalizeSongs(draft)` against `songStore.songs` by ID:

- added: ID only in the draft
- removed: ID only in the active list
- changed: same ID, different `toSongsJson` output

A rename shows as one removed and one added song. That is accurate, because the ID does change.

Dirty Discard, Reset and importing over a dirty draft need only a yes/no, so `window.confirm` covers them. Add rows asks for a count with `window.prompt` (default 10, one pack); `addRows(count)` makes the first row free and the rest paid, since a pack is one free song plus paid ones.

The review's Export serializes the draft. The toolbar Export serializes `songStore.songs`. The toolbar hides Export while drafting, so an unvalidated draft is never exported.

### Source label moves to `songStore`

`overrideName` becomes `songStore.sourceName: string | null`:

- set to `draft.origin ?? 'edited'` on Apply
- cleared on reset and on page load, so after a reload the label shows "override.json" as before

### Layout

`ConfigTab` keeps its heading, with the description rewritten to match ("Browse, edit or import the song list the randomizer uses."). Below it is one toolbar row on a 2px ink rule:

- **viewing:** count and source on the left (dot leader), then Import, Export, Edit, Reset as outline buttons on the right
- **drafting:** a purple wash with "draft" plus the origin and a change count on the left, then Add rows, Discard and Apply on the right. Apply is inked solid (charcoal fill), because gold stays reserved for Randomize.

The song table spans the full width under the toolbar, inside `overflow-x-auto`, as a ruled grid:

- 2px ink header rule and 1px hairline rows
- chart headers in difficulty colors
- tabular figures
- a purple wash on the toolbar while drafting

The table and toolbar are a new `SongTable.vue`. `SongPreviewPanel.vue` and `SongUploadPanel.vue` are deleted. Import is an outline button wrapping a visually hidden file input, so it stays in the tab order, as the upload zone's input does today.

## Risks / Trade-offs

- [A user's stored override fails the stricter rules and silently reverts to the bundled list] → Fallback is existing behavior. The bundled list passes. This is a fan tool with few custom-list users. The proposal marks it **BREAKING**.
- [Another window applies or resets while this window drafts; Apply then overwrites it] → Last write wins, by decision. The review diff is computed against the current active list, so it shows what will be lost.
- [An artist name containing a comma can't be entered] → Code comment `shortcut: comma split, switch to chip input if an artist name ever contains a comma`.
- [Users who relied on one-click upload now need Import, then Apply, then Confirm] → Two extra clicks for a rare action, in exchange for seeing what changes before other windows reload.
- [`window.confirm` doesn't match the songbook look] → Accepted for now; the impeccable pass can replace it with the same `<dialog>` pattern.
- [Persisting every keystroke to storage] → About 20 KB for 87 songs. `useStorage` writes synchronously and that's fine at this size. The draft key doesn't fire the override listener.

## Migration Plan

No data migration. The bundled `songs.json` already satisfies the new rules (checked: 87 songs, all four charts as integers 1 to 19, unique sort numbers 1 to 87, unique titles, album codes 1:1). Rollback is a revert. Leftover `ntrsv-songs-draft` keys are ignored by the old code.
