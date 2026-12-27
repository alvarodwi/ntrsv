# Bugs found by the coverage tests

Each entry was reproduced in the mounted app on 2026-12-27. The owner decided on each the same day (task 5.2). Line numbers are from before the fixes.

## An imported song that is not in the active list still warns about its ID

- **Where:** `startFrom()` in `src/stores/songDraftStore.ts:75` gives every imported row a `baseId`, whether or not the active list has that ID. `isRenamed()` in `src/components/config/SongTable.vue:185` warns whenever the title no longer matches it.
- **Steps:** import a file with a song the active list doesn't have, and edit its title. Or import an entry with an empty title.
- **Now:** "Renaming changes this song's ID." shows under the title. With an empty title it shows at once, before any edit.
- **Should:** warn only for a song that exists in the active list ("Title rename warning" in the `song-editor` spec).
- **Decision:** Fix now. Done in its own `fix:` commit on this branch.

## A draft loses IDs that don't come from the title

- **Where:** `toRaw()` in `src/stores/songDraftStore.ts:26` drops `id`, and `diff()` makes new IDs from the titles. A title without Latin letters or digits gets a random ID each time (`generateSongId()` in `src/services/songService.ts`).
- **Steps:** have an active list with a song that has an explicit `id`, or one titled `星`. Press Edit, change another song and press Apply.
- **Now:** both songs show the rename warning before any edit. The review lists each as added and as removed, though neither was touched. Applying gives them new IDs, so a pick of one is cleared.
- **Should:** leave untouched songs out of the review and keep their IDs. The `song-library` spec keeps a string `id` from the data, but the export format has none, so what to do with it is a choice. The bundled list has no such songs.
- **Decision:** Fix later, in its own OpenSpec change, as the draft, the export format and the specs must agree on what happens to IDs. Not fixed.

## Deleting a row leaves the error mark on the wrong song

- **Where:** `invalidRow` in `src/components/config/SongTable.vue:20` is a position in the list, and deleting a row doesn't update it.
- **Steps:** with three songs, set the HARD rating of song 2 to 20, press Apply, then delete song 1.
- **Now:** the mark stays on the second row, which is now the valid song 3. The error still says "Song 2".
- **Should:** mark the failing song, or clear the mark and the error on a delete. The spec doesn't say what a delete does to them.
- **Decision:** Clear the mark and the error on a delete. Done in its own `fix:` commit on this branch.
