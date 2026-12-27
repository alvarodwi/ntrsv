# Tasks

## 1. IDs from titles

- [x] 1.1 In `src/services/songService.test.ts`, replace the tests for kept and suffixed IDs with the delta spec's scenarios: an explicit `id` is ignored, `星` gets the ID `星` on every load, `星` and `月` pass validation together, and a blank title fails. Verify: the new tests fail for the expected reasons.
- [x] 1.2 In `src/components/config/SongTable.test.ts`, test the "Untouched songs keep their IDs" scenario through the Config tab: no rename warning on opening the draft, one changed song in the review, and a pick of an untouched song kept after Apply. Verify: it fails before the fix.
- [x] 1.3 In `src/services/songService.ts`, add the fallback to `slugify()`, refuse titles without a slug in `invalidField()`, reduce `normalizeSongs()` to the title slug and delete `generateSongId()`. Update the comment on `RawSong` in `src/types/song.ts` if it no longer fits. Verify: all tests pass, and every bundled song has the same ID as before.

## 2. Closing

- [x] 2.1 Run `bun run format && bun run check && bun run build` and `openspec validate --all`. Verify: all pass.
- [ ] 2.2 By hand, with the main window and the popup open together, apply a list with a song titled `星` and pick it from each window. Verify: the other window shows it.

## Workflow follow-up

- Archive with `/openspec-archive-change` on `fix/song-ids`, then merge into `develop` with `--no-ff` once the owner approves.
