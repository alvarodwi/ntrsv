# Proposal

## Why

The earlier follow-up changes closed the "Duplication / fragility" items (13-18) in
the baseline known-issues list. A pass over the code after those changes found a
few smaller redundancies that the list never named: a duplicated type, a song
lookup the caller doesn't need, fallbacks that can never fire, guards for a
server-side environment the app doesn't have, the same array check written three
times, and an unused dependency. Removing them finishes the duplication cleanup.
The remaining dependencies are bumped in the same pass. No behavior changes.

## What Changes

- **One pick type.** `Candidate` (`src/types/candidate.ts`) and `SongPick`
  (`src/types/songPick.ts`) are the same shape, `{ song, difficulty }`. Keep
  `Candidate` and delete `songPick.ts`. Lane sync's `selected` uses `Candidate`.
- **`emitSelection` takes the pick.** Both callers already hold the drawn
  `Candidate`. They currently pass `song.id` and `difficulty`, and
  `emitSelection` looks the song up again with a non-null assertion
  (`songStore.byId(songId)!`). It will take the `Candidate` directly and build the
  `RESULT` payload from it.
- **No dead difficulty fallbacks.** `ResultPanel.vue` and `LaneCover.vue` wrap
  `difficultyClasses` in helpers that take `diff: string`, cast it, and fall back
  to gold/white classes when there is no match. Validation only lets CASUAL,
  NORMAL, HARD and EXPERT through as chart keys, and the pick's difficulty is
  typed `Difficulty`, so the fallback branches can never run. Index
  `difficultyClasses` directly and remove the helpers.
- **No SSR guards.** `songService.ts` checks `typeof window === 'undefined'` in
  four places. The app is a client-only SPA. Remove the checks.
- **One array check.** `normalizeSongs`, `loadCustomSongData` and
  `loadSongsFromFile` each check `Array.isArray`. `validateSongs` will accept
  `unknown` and check for an array itself, so each load path calls it once.
  `normalizeSongs` drops its own check. The bundled list goes through the same
  check. Every source uses one message for non-array JSON: "Song list must be a
  JSON array." The spec only requires that the upload shows an error.

- **Dependencies.** Bump every dependency to its latest release, majors included
  (pinia 4, `@vueuse/core` 15, `@types/node` 26 to match the Node 26 runtime).
  Pinia 4 needs `@vue/devtools-api` as a peer, so add it. `@vueuse/core` stays: no
  app code imports it, but `motion-v` requires it as a peer. TypeScript stays on
  6.0 because typescript-eslint does not support 7.0 yet. Fix the
  native-config-loader warnings Vite 8.3 now prints for `vite.config.ts`.

Out of scope:

- Known issue 8 (IDs derived from title slugs). It is a data design choice, not
  duplication, and the `Song ID assignment` requirement specifies it.
- Keeping a string `id` from the data. The spec requires it, so it is not dead
  code.
- The two `randomize()` functions in `RandomizerTab.vue` and `LaneCover.vue`. They
  differ on purpose: the main page clears on an empty pool, and the lane cover
  keeps its pick.

## Capabilities

### New Capabilities

<!-- none -->

### Modified Capabilities

<!-- none: refactor only, no requirement changes (skip_specs: true) -->

## Impact

- Code: `src/types/candidate.ts`, `src/types/songPick.ts` (deleted),
  `src/composables/useLaneSync.ts`, `src/components/randomizer/RandomizerTab.vue`,
  `src/components/randomizer/ResultPanel.vue`, `src/pages/LaneCover.vue`,
  `src/services/songService.ts`.
- `package.json`, `yarn.lock`, `vite.config.ts`: dependency bumps and the config
  loader fixes.
- No protocol, data or UI changes.
