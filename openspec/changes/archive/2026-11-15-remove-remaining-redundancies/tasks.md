# Tasks

## 1. Types and lane sync

- [x] 1.1 Delete `src/types/songPick.ts` and switch `useLaneSync.ts` `selected` to `Candidate`. Verify: `grep -rn SongPick src` returns nothing and `yarn check` passes.
- [x] 1.2 Change `emitSelection` to take a `Candidate`, drop the `byId(...)!` lookup, and build the `RESULT` payload from the pick. Update callers in `RandomizerTab.vue` and `LaneCover.vue`. Verify: `yarn check` passes; no `!` non-null assertion remains in `useLaneSync.ts`.

## 2. Components

- [x] 2.1 In `ResultPanel.vue`, remove `selectedDifficultyGlow`/`selectedDifficultyText` and index `difficultyClasses` directly in the template. Verify: `yarn check` passes; the result card colors are unchanged for each difficulty.
- [x] 2.2 In `LaneCover.vue`, remove `classesFor` and the four `selectedDifficulty*`/`difficultyGlowClass` helpers and index `difficultyClasses` directly. Verify: `yarn check` passes; the lane cover colors are unchanged.

## 3. Song service

- [x] 3.1 Remove the four `typeof window === 'undefined'` guards in `songService.ts`. Verify: `grep -n "typeof window" src` returns nothing.
- [x] 3.2 Make `validateSongs(raw: unknown)` check for an array, call it once in each load path (upload, stored override, bundled), and drop the separate `Array.isArray` checks in `normalizeSongs`, `loadCustomSongData` and `loadSongsFromFile`. One message for every source: "Song list must be a JSON array." Verify: uploading `{}` shows that message; uploading an entry with no `album` shows "Song N: invalid album"; a corrupt stored override falls back to the bundled list.

## 4. Dependencies

- [x] 4.1 Keep `@vueuse/core`. Nothing in `src` imports it, but it is a required peer dependency of `motion-v`, so removing it is wrong. Bump it to 15. Verify: `yarn install` reports no missing peer for `motion-v`.
- [x] 4.2 Bump every dependency to its latest version, majors included. Add `@vue/devtools-api` ^8.2.1, a required peer of pinia 4. TypeScript stays on `~6.0.3`: with 7.0 installed, `yarn lint` fails with "typescript-eslint does not support TS 7.0" (it supports `>=5.8.0 <6.1.0`). Verify: `yarn lint`, `yarn check` and `yarn build` pass.
- [x] 4.3 Clear the new Vite 8.3 native config loader warnings in `vite.config.ts`: import `package.json` with `with { type: 'json' }` and use `import.meta.dirname` in place of `__dirname`. Verify: `yarn build` prints no `(!)` warning.

## 5. Verification

- [x] 5.1 Run `yarn format && yarn lint && yarn check && yarn build` and confirm they all pass.
- [x] 5.2 Open the main window and the lane cover together. Randomize from each, then trigger an empty pool from each. Confirm the pick syncs, the main page shows "No matches" and the lane cover drops to standby, and the lane cover's own empty pool keeps its pick and shows the notice.

## Workflow follow-up

- Branch `chore/remove-remaining-redundancies`, commit with `refactor:`.
- Archive with `/openspec-archive-change` before merging.
