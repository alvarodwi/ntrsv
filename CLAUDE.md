# ntrsv

Song randomizer for the NIKKE "Tracing the Stars" rhythm minigame. Vue 3 + Pinia +
UnoCSS SPA, hash routing, no backend. Two routes: `#/` main page, `#/lane`
popup lane cover (always-on-top lane blocker acting like a fade-in mod),
synced over BroadcastChannel `ntrsv-lane`. Netlify deploys from `main`.

## Before working

- Read `CONTRIBUTING.md` and follow the matching flow (song pack vs code change).
- Behavior specs live in `openspec/specs/`; read the relevant ones before
  changing behavior. Code changes go through OpenSpec (`/openspec-propose`,
  `/openspec-apply-change`, `/openspec-archive-change`). Never edit
  `openspec/specs/` by hand.
- Specs record current behavior including quirks marked "(known issue)".
  Don't "fix" those silently; fixing one is a spec change.

## Checks

- `bun run format && bun run lint && bun run check && bun run build`. No test suite exists.
- Prettier formats markdown too. OpenSpec and agents write unformatted `.md`,
  so run `bun run format` before `bun run check`. `.agents/` and `.claude/` are
  tool-managed and prettier-ignored.
- Touching lane sync: verify with the main window and the popup open together.

## Data

- `public/songs.json` has no `id`s; IDs derive from title slugs. Renaming a
  title changes its ID.
