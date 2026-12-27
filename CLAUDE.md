# ntrsv

Song randomizer for the NIKKE "Tracing the Stars" rhythm minigame. Vue 3 + Pinia +
UnoCSS SPA, hash routing, no backend. Two routes: `#/` main page, `#/lane`
popup lane cover (always-on-top lane blocker acting like a fade-in mod),
synced over BroadcastChannel `ntrsv-lane`. Netlify deploys from `main`.

## Before working

- Read `CONTRIBUTING.md` and follow the matching flow (song pack vs code change).
- Code changes branch from `develop` and merge back with `--no-ff`. Song packs
  branch from `main`, go to `main` by PR, then `main` is merged into `develop`.
  A release fast-forwards `main` to `develop`.
- Behavior specs live in `openspec/specs/`; read the relevant ones before
  changing behavior. Code changes go through OpenSpec (`/openspec-propose`,
  `/openspec-apply-change`, `/openspec-archive-change`). Never edit
  `openspec/specs/` by hand.
- Specs record current behavior including quirks marked "(known issue)".
  Don't "fix" those silently; fixing one is a spec change.

## Checks

- `bun run format && bun run check && bun run build`. `check` covers formatting,
  lint, types and tests.
- `bun run test` runs the tests alone; `bun run test --coverage` adds line coverage
  and writes `coverage/lcov.info`.
- `.githooks/pre-commit` runs `check`. Enable it once per clone:
  `git config core.hooksPath .githooks`.
- Oxfmt formats markdown too. OpenSpec and agents write unformatted `.md`,
  so run `bun run format` before `bun run check`. `.agents/` and `.claude/` are
  tool-managed and Oxfmt ignores them.
- Touching lane sync: verify with the main window and the popup open together.

## Code

- Import from `@/`, never `../`.
- Page components in `src/pages/` end in `Page` (`HomePage.vue`).
- Fix lint findings in the code; no `eslint-disable`.

## Tests

- Tests sit beside their source as `*.test.ts`. What they share is in
  `src/testing/`, which the app never imports: `app.ts` (opens the app at `/` or
  `/lane`, finds elements by accessible name, cleans up), `server.ts` (answers
  `fetch`; an unknown request fails its test), `songs.ts` (invented songs) and
  `windows.ts` (plays the other window; an unexpected message fails its test).
- A UI change needs a component test. Open the real app and assert on text, roles,
  labels, stored values and messages sent, not on CSS classes or snapshots.
- The scenarios in `openspec/specs/` say what to test. Never write a test that locks
  in wrong behavior.

## Data

- `public/songs.json` has no `id`s; IDs derive from title slugs. Renaming a
  title changes its ID.
