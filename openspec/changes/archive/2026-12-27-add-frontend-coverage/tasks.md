# Tasks

Each group is one session. To start one: be on `test/coverage` with a clean tree, read the session notes at the end of this file, and do only the next unfinished group. Before ending, tick its boxes, add its session notes and commit. Nothing is pushed.

Every group ends with `bun run format && bun run check && bun run build` passing.

## 1. Foundation

- [x] 1.1 Create `test/coverage` from `develop` and commit this change's planning files on it. Verify: `git status` is clean on the new branch.
- [x] 1.2 Add `vitest`, `@vitest/coverage-istanbul`, `@vue/test-utils` and `happy-dom` as dev dependencies, and a `test` script (`vitest run`). In `vite.config.ts`, import `defineConfig` from `vitest/config` and set the happy-dom environment and the Istanbul coverage: include `src/**/*.{ts,vue}`, exclude tests, `src/testing/**` and `src/main.ts`, report `text-summary` and `lcovonly`. Add `coverage` to `.gitignore`. Verify: `bun run build` still passes, and after 1.3 `bun run test --coverage` writes `coverage/lcov.info`.
- [x] 1.3 Add `src/testing/` with the app opener, the `fetch` fake, the song builder, lookups by accessible name and the shared cleanup, as design.md describes. Add the ESLint test overrides. Add `src/App.test.ts`, which opens `/` and `/lane`. Verify: both routes render, and a request the fake doesn't know fails its test.
- [x] 1.4 Add `bun run test` to `check`, and update the comment in `.githooks/pre-commit`. Verify: a failing test makes `bun run check` fail.
- [x] 1.5 Set up Sonar. In `sonar-project.properties`: `sonar.tests=src`, test inclusions and matching source exclusions for `**/*.test.ts` and `src/testing/**`, `sonar.javascript.lcov.reportPaths=coverage/lcov.info`, and `src/main.ts` in `sonar.coverage.exclusions`. In `mise.toml`, run `bun run test --coverage` before the scan. Verify: the excluded files match `vite.config.ts`, and `mise run sonar` still refuses to run on this branch.
- [x] 1.6 Update `CLAUDE.md` and `CONTRIBUTING.md`: how to run tests and coverage, where tests and helpers go, that a UI change needs a component test, and that `check` and the scan include tests. Verify: `git grep -niE "no automated|no test suite|until tests exist" -- CLAUDE.md CONTRIBUTING.md` finds nothing.
- [x] 1.7 Test `songService.ts` against the `song-library` spec (IDs, validation, override, file parsing, export shape) and `themes.ts` against the `theme` spec. Verify: both files are at 80% of lines or more.

## 2. Randomizer

- [x] 2.1 Test filtering against the `song-filtering` spec through the main page: each filter, how they combine, reset, and paid-only albums. Verify: `filterStore.ts`, `songStore.ts` and `FilterPanel.vue` are at 80% of lines or more together.
- [x] 2.2 Test the draw and result against the `chart-randomizer` spec: candidates, the pick shown, and an empty pool. Verify: `randomizerStore.ts`, `RandomizerTab.vue` and `ResultPanel.vue` are at 80% of lines or more together.
- [x] 2.3 Test the main page against the `app-shell` spec: tabs, theme button, version, opening the lane cover, a song list that fails to load, and a list changed in another window. Verify: `HomePage.vue` is at 80% of lines or more.

## 3. Lane cover and sync

- [x] 3.1 Test sync from the main page against the `lane-sync` spec, with a second channel as the popup: selection, clear, filter snapshots, the opening handshake, no echo of an applied filter, and unknown songs. Verify: `useLaneSync.ts` and `channel.ts` are at 80% of lines or more together.
- [x] 3.2 Test `/lane` against the `lane-cover` spec: standby, active, randomize, its own song list, and the state request on opening. Verify: `LaneCoverPage.vue` is at 80% of lines or more.

## 4. Song editor

- [x] 4.1 Test the draft against the `song-editor` spec: start, import, persistence, add and delete rows, check, diff, apply and discard. Verify: `songDraftStore.ts` is at 80% of lines or more.
- [x] 4.2 Test the table through the Config tab: viewing, every editable field, the new album inputs, the rename warning, validation messages, review and confirm, import over an open draft, export and reset. Verify: `SongTable.vue` is at 80% of lines or more.

## 5. Closing

- [x] 5.1 Run `bun run test --coverage`. Verify: at least 80% of lines overall. If not, close the gap in the files with the most uncovered lines.
- [x] 5.2 If `bugs.md` exists, go through it with the owner and record a decision for each entry. Verify: every entry ends with one.
- [x] 5.3 From a clean clone of the branch, run `bun install --frozen-lockfile && bun run check && bun run build`, and run `openspec validate --all` in the repo. Verify: all pass.

## Workflow follow-up

- Archive with `/openspec-archive-change` on this branch, then merge into `develop` with `--no-ff` once the owner approves.
- Owner: run `mise run sonar` on `develop` and check that coverage shows.

## Session notes

Each session adds what the next ones need: helpers added, traps found, and the coverage reached.

### Group 1

- Helpers. `app.ts`: `openApp`, `named`, `button`, `press`, `text`, `says`, and the cleanup. `server.ts`: `serve`, `asked`, `settle`; `/songs.json` answers three songs unless a test serves its own. `songs.ts`: `songList(...partials)`, valid and numbered.
- A test that touches module state or storage without opening the app still imports `@/testing/app`, for its cleanup and Pinia.
- `text` joins neighbouring elements without a space, so the rating labels read `Min1` and `Max19`. There is no lookup for inputs yet; group 2 needs one first.
- The theme button is there twice, in the desktop and the mobile header. `button` takes the first.
- happy-dom reports a cancelled animation as an unhandled rejection, which fails the run. `app.ts` patches `Animation.prototype.cancel` for that.
- `restoreMocks` and `unstubGlobals` are on, so tests don't restore spies or stubs themselves.
- After adding packages, the build failed on a stale `node_modules`. `bun install --force --frozen-lockfile` fixed it.
- Bug fixed: an explicit `id` was not counted as used, so another song could get the same ID.
- Lines: `songService.ts` 98%, `themes.ts` 100%, overall 53%.

### Group 2

- Helpers in `app.ts`: `picked` (the chart on show, or null) and `drawable` (every chart Randomize can pick, for pools of up to 16).
- `text` does separate siblings that Vue condensed to one space, so a chart in the result reads `EXPERT selected 15`.
- `changedElsewhere` in `HomePage.test.ts` plays a song list changed in another window. Move it to `src/testing/` if group 3 needs it for `/lane`.
- For the editor's inputs in group 4, `named(app, 'input', 'Song 1 title')` works, as they have an `aria-label`. The rating sliders don't, so `FilterPanel.test.ts` finds them through their label.
- Left for 3.1: the messages a pick or an empty pool sends, and "No matches" ending on a pick from another window.
- Not testable in happy-dom, so still checked by hand: the `md` breakpoint, the colors and the pinned Randomize button.
- No bugs found against the three specs.
- Lines: every file of the group 100%, overall 70%.

### Group 3

- Helper file `windows.ts`: `otherWindow` (`post` a message, `hears` exactly these), the messages `pick` and `filters`, and `changedElsewhere`, moved from `HomePage.test.ts`.
- `post` returns once the app has dealt with the message, so assert right after it. A message heard but never expected fails the test, so "sends nothing" needs no assertion of its own.
- For group 4: applying or resetting a list sends no channel message. Other windows learn of it from the `storage` event, which happy-dom may not fire, so check `localStorage` instead.
- Bug fixed: after taking over filters from another tab, changing them and then changing back sent no `SYNC_FILTER`, so the other windows kept the older filters.
- Still checked by hand: both real windows together, the opaque background, the difficulty colors and the band.
- Lines: every file of the group 100%, overall 75%.

### Group 4

- Helper in `app.ts`: `reload`, which starts the main page over with only what is in storage.
- happy-dom has no `confirm` or `prompt`, so stub them with `vi.stubGlobal`. The artists and tags fields save on `change`, which `setValue` doesn't send for an input.
- Bug fixed: choosing another album and then the old one again still counted as a change, so Discard asked for confirmation.
- `bugs.md` has three entries for 5.2, all about the editor. No test covers what they describe.
- Still checked by hand: the real file picker and download, the sticky toolbar, and the focus and Escape key in the review dialog.
- Lines: both files of the group 100%, overall 99.8%.

### Group 5

- Decisions on `bugs.md`: the rename warning and the misplaced error mark are fixed, each in its own `fix:` commit with a test. The lost IDs wait for their own OpenSpec change, so keep that entry in view when archiving.
- In the clean clone, the parts of `check` and `build` ran side by side instead of as one chain. The same commands ran, and all passed.
- Lines: overall 99.8% (529 of 530), 155 tests.
