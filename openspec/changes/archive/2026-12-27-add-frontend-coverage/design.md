# Design

## Context

See proposal.md for the motivation. The model is the sibling checkouts: `../edelweiss/openspec/changes/archive/2026-12-25-frontend-coverage/`, `../shiniri/docs/plans/archive/2026-12-25-ui-coverage.md`, and the helpers in `../shiniri/ui/src/testing/`. This design wins where they differ.

A trial on 2026-12-27, in a scratch copy with one test that mounts the app, randomizes and opens Config:

| Check                              | Result                                                              |
| ---------------------------------- | ------------------------------------------------------------------- |
| Vitest 5.1.2 on Bun 1.5.0, no Node | Passes. `process.versions.bun` is set inside the tests              |
| Istanbul coverage on Bun           | 46.59% (246 of 528 lines)                                           |
| V8 coverage on Bun                 | 46.38% (244 of 526 lines), the same as on Node                      |
| happy-dom 21                       | Mounts the app, motion-v included. `dialog.showModal()` opens       |
| `BroadcastChannel`                 | happy-dom has none. The runtime's own delivers between two channels |

Sonar and Vitest count lines differently, so their figures will not match exactly.

State that outlives a mounted app, and so can leak between tests in one file:

- `selected` and `lastApplied` in `useLaneSync.ts` are module variables. `selected` can be reset through `useLaneSync()`; `lastApplied` cannot.
- `channel.ts` holds one channel for the module's lifetime. `onLaneEvent` replaces the handler, but unmounting does not remove it.
- `onCustomSongsChange` adds a `storage` listener that is never removed.
- `localStorage` holds the custom list, the draft and the theme. `<html>` keeps the `dark` class.

## Goals / Non-Goals

**Goals:**

- Tests that fail when specified behavior breaks. The requirements and scenarios in `openspec/specs/` are the checklist.
- Each task group can be done in its own session, from this change's files alone.

**Non-Goals:**

- Raising the figure with padding tests. Trivial files are covered through their parents.
- Changing app code to make it easier to test.

## Decisions

**80% of lines overall, no threshold in `check`.** Each group also reaches 80% across the files it lists; a single file may fall short if the session notes say why. Same as both siblings. Coverage is measured at the end of each group and by `mise run sonar`.

**Istanbul, not V8.** The siblings use `@vitest/coverage-v8` on Node. Vitest's docs say V8 coverage does not work on Bun. It did in the trial, but it is unsupported and could break on an update. Istanbul works on any runtime, and the figures are nearly the same.

**happy-dom, as in shiniri.** One environment for all tests, set in `vite.config.ts`, so test files need no header. Alternative: jsdom, as in edelweiss. Not tried here, and happy-dom already passed.

**Mount the real app.** Tests open `App` at `/` or `/lane` with the real router, a fresh Pinia and the real children. A component is mounted alone only when it has many branches of its own. Assert on text, roles, labels, stored values and messages sent. No snapshots, no checks on CSS classes or component internals. The `dark` class on `<html>` is the exception, as it is what the theme does.

**Fake only what the browser or network does.** `fetch` serves a small invented song list, and any other request fails the test. `window.open`, `confirm`, `prompt`, `matchMedia` and object URLs are faked where a test needs them. `Math.random` is stubbed where the pick matters.

**A second `BroadcastChannel` plays the other window.** Module state is shared inside one test process, so two mounted apps would not behave as two windows. The test opens its own `ntrsv-lane` channel, posts what the other window would, and records what arrives. Checking both real windows together stays manual.

**Helpers in `src/testing/`.** Out of coverage in `vite.config.ts` and test code in Sonar. Add a builder or fake when a test first needs it. Song data is typed and invented, not copied from `public/songs.json`. Shared cleanup resets the state listed under Context.

**ESLint.** As in shiniri, `require-await` is off for `**/*.test.ts`, and the `src/services/**` import limits skip test files. No other rule is relaxed.

**Bugs.** A small, obvious bug that contradicts a spec gets its own `fix:` commit with the test that caught it. Anything larger, debatable, or marked "(known issue)" in a spec goes in `bugs.md` beside this file: what happens, what should, the steps, the file and line. Never write a test that locks in wrong behavior.

**One branch, one session per group.** All groups go on `test/coverage`, cut from `develop`, and it merges once at the end. Groups 2, 3 and 4 need only group 1, but share the branch, so they run one at a time. Progress carries over through the checkboxes and the session notes in tasks.md.

## Risks / Trade-offs

- [Every commit now runs the tests] → Keep them fast. The trial's single test took under a second.
- [`lastApplied` leaks between tests] → Use a different filter in each sync test, or load a fresh module with `vi.resetModules()`.
- [happy-dom has no layout, and its dialog focus is not a browser's] → Animations, sticky layout, focus trapping and window placement stay manual checks.
