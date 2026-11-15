# Tasks

## 1. Dead files and README

- [x] 1.1 Delete `src/style.css` and `src/assets/` (`hero.png`, `vite.svg`, `vue.svg`); verify `grep -rn "style.css\|assets/\(hero\|vite\|vue\)" src index.html` returns nothing and `yarn build` passes
- [x] 1.2 In `README.md`, change "currently listing 35 songs" to the count from `public/songs.json` (87) and set the "valid per" date to the date of the change; verify the number matches `python3 -c "import json;print(len(json.load(open('public/songs.json'))))"`

## 2. Typed lane channel

- [x] 2.1 In `src/types/laneEvent.ts`, type `LaneSelectionPayload.difficulty` as `Difficulty`; verify `yarn lint` passes
- [x] 2.2 In `src/services/channel.ts`, make the `BroadcastChannel` module-private and export `postLaneEvent(event: LaneEvent)` and `onLaneEvent(handler: (event: LaneEvent) => void)`; verify `yarn lint` passes
- [x] 2.3 Switch `useLaneSync.ts` and `LaneCover.vue` to the helpers, and switch on `event.type` so the payloads narrow without casts; verify `grep -rn "laneChannel\|postMessage\|onmessage" src` matches only inside `channel.ts`, and that `yarn lint` passes

## 3. Filter store: bounds, defaults, getters

- [x] 3.1 In `filterStore.ts`, export `RATING_MIN = 1` and `RATING_MAX = 19` and use them in state defaults and `reset()`; add a `hasActiveFilters` getter covering difficulties, albums, tags and rating range; verify `grep -rn "\b19\b" src` matches only the constant
- [x] 3.2 In `FilterPanel.vue`, use `filter.hasActiveFilters`, `songs.allTags` and `songs.allAlbums` in place of the local computeds, and bind slider `min` / `max` to the constants; verify the album and tag chips and the Reset visibility behave as before
- [x] 3.3 Change both sliders from `v-model.number` + `@input` to `:value` + `@input` calling `setMinRating` / `setMaxRating`; verify that dragging min past max raises max, dragging max below min lowers min, and the displayed numbers track the handles

## 4. Access filter

- [x] 4.1 In `filterStore.ts`, replace `access` / `toggleAccess` with `includePaid: true` and `setIncludePaid(v)`. Turning it off removes `songStore.paidOnlyAlbums` codes from `albums`. `reset()` sets `includePaid = true`, and `hasActiveFilters` also counts `!includePaid`. Verify `grep -rn "toggleAccess\|filter.access" src` returns nothing
- [x] 4.2 In `songStore.ts`, add a `paidOnlyAlbums` getter (a Set of album codes whose songs are all `paid`); verify that with the bundled list it holds the six non-`TTS` albums and not `TTS`
- [x] 4.3 In `randomizerStore.getCandidates()`, add the song-level check `filter.includePaid || song.access === 'free'`; verify that with PAID off, repeated Randomize only returns `TTS` songs
- [x] 4.4 Add `includePaid` to `FilterSnapshot`, to `serializeFilter` and to `applyFilter` in `useLaneSync.ts`; verify `yarn lint` passes
- [x] 4.5 In `FilterPanel.vue`, replace the `v-if="false"` block with a visible Access section (same slot): a fixed FREE chip (always on, disabled) and a PAID chip bound to `includePaid`. Album chips get `:disabled` plus a disabled style when `!filter.includePaid && songs.paidOnlyAlbums.has(album.code)`. Verify each `song-filtering` scenario by hand: default both on, PAID off leaves only free songs, FREE can't be toggled, a selected `TTS_EP_V1` is deselected, chips re-enable without reselecting, tags stay enabled, and Reset shows and restores PAID

## 5. Integration check

- [x] 5.1 Run `yarn format && yarn lint && yarn check && yarn build` and verify all pass
- [x] 5.2 With the main page and lane cover open together, turn PAID off on the main page, then randomize from the lane cover several times and verify every pick is a `TTS` song. Also verify that main-page picks still show in the lane cover, and that Reset on the main page restores the full pool in both windows
- [x] 5.3 Run `openspec validate finish-access-filter-and-remove-dead-code --strict` and verify it passes

## Workflow follow-up

- Archive with `/openspec-archive-change` in the same PR, before merging.
- Branch: `feat/finish-access-filter-and-remove-dead-code`.
