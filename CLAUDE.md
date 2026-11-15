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
- `yarn lint && yarn check && yarn build`. No test suite exists.
- Touching lane sync: verify with the main window and the popup open together.

## Data
- `public/songs.json` has no `id`s; IDs derive from title slugs. Renaming a
  title changes its ID.
