# Contributing

Two kinds of change, two flows.

## Setup

Once per clone:

```sh
bun install
git config core.hooksPath .githooks
```

The hook runs `bun run check` (formatting, lint and types) before each commit.
`mise.toml` pins the Bun version.

## A. Song pack update (data only)

For new in-game song packs. Touches `public/songs.json` only.

1. Branch: `feat/<event-slug>-patch` (e.g. `feat/maria-n-patch`)
2. Append songs to `public/songs.json`. Each entry:
   `title`, `artists[]`, `album { name, code }`, `access` (`free`|`paid`),
   `charts { CASUAL, NORMAL, HARD, EXPERT }` (ratings 1-19), `sortNumber`, `tags[]`.
   No `id` field: IDs come from title slugs, so keep titles unique and
   don't rename existing titles (that changes their ID).
3. Check: `bun run format && bun run check && bun run build`, then load the app and confirm the new
   album/tags appear in filters.
4. Commit: `feat: update song list to include <pack name>`
5. PR title: `[Patch] <EVENT NAME> (MM/DD/YY)`
6. Update the song count/date in README if it's stated there.

## B. Behavior / code change (OpenSpec)

Specs in `openspec/specs/` describe current behavior and are the source of truth.

1. Explore (optional): `/openspec-explore` to think it through.
2. Propose: `/openspec-propose` creates `openspec/changes/<name>/`
   (proposal, delta specs, design, tasks).
3. Implement: `/openspec-apply-change` works through `tasks.md`.
4. Branch: `feat/<name>` or `fix/<name>`; Conventional Commits
   (`feat:`, `fix:`, `chore:`).
5. Check: `bun run format && bun run check && bun run build`. There are no automated
   tests; verify by hand, including the lane cover popup if sync is touched
   (open both windows and randomize from each).
6. Archive: `/openspec-archive-change` merges delta specs into `openspec/specs/`.
   Do this in the same PR, before merging.
7. Never edit `openspec/specs/` directly; go through a change.

Import from `@/` instead of `../`, and end page component names in `Page`
(`HomePage.vue`). ESLint enforces the first.

Known issues to pick from: "Known issues" in
`openspec/changes/archive/2026-11-15-add-baseline-specs/proposal.md`.

## SonarQube

After a merge to `develop`, run `mise run sonar` on `develop`. It needs
`SONAR_HOST_URL` and `SONAR_TOKEN` in `.env`; copy `.env.example` to start.
Never commit either value, as this repo is public.

The scan only reports and blocks nothing. The quality gate may be red on coverage
until tests exist.

## Release

Netlify builds and deploys automatically from `main`. To mark a release,
bump `version` in `package.json` and commit `chore: bump to version X.Y.Z`.
