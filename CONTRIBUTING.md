# Contributing

`develop` is the trunk. `main` is what is live: Netlify deploys every push to it.
Two kinds of change, two flows.

| Change                          | Branch from | Goes to                                |
| ------------------------------- | ----------- | -------------------------------------- |
| Song pack (data only)           | `main`      | `main` by PR, then `main` to `develop` |
| Behavior, code, tooling or docs | `develop`   | `develop`, live at the next release    |

## Setup

Once per clone:

```sh
bun install
git config core.hooksPath .githooks
```

The hook runs `bun run check` (formatting, lint, types and tests) before each commit.
`mise.toml` pins the Bun version; `netlify.toml` repeats it for deploys.

## A. Song pack update (data only)

For new in-game song packs. Touches only `public/songs.json`,
and the song count/date in README if it's stated there. A pack goes live at once,
without waiting for unreleased code.

1. Branch from `main`: `feat/<event-slug>-patch` (e.g. `feat/maria-n-patch`)
2. Append songs to `public/songs.json`. Each entry:
   `title`, `artists[]`, `album { name, code }`, `access` (`free`|`paid`),
   `charts { CASUAL, NORMAL, HARD, EXPERT }` (ratings 1-19), `sortNumber`, `tags[]`.
   No `id` field: IDs come from title slugs, so keep titles unique and
   don't rename existing titles (that changes their ID).
3. Check: `bun run format && bun run check && bun run build`, then load the app and confirm the new
   album/tags appear in filters.
4. Update the song count/date in README if it's stated there.
5. Commit: `feat: update song list to include <pack name>`
6. Open a PR to `main`, titled `[Patch] <EVENT NAME> (MM/DD/YY)`.
   Start the body with `Added N new songs from <pack name>`, then list the new songs
   in a table: `#` (`sortNumber`), title, artists, access, the four chart ratings
   and tags. See [#7](https://github.com/alvarodwi/ntrsv/pull/7) for an example.
7. After it merges, merge `main` into `develop`. Otherwise the next release can't
   fast-forward.

## B. Behavior / code change (OpenSpec)

Specs in `openspec/specs/` describe current behavior and are the source of truth.

1. Branch from `develop`: `feat/<name>`, `fix/<name>` or `chore/<name>`.
   Conventional Commits (`feat:`, `fix:`, `chore:`).
2. Explore (optional): `/openspec-explore` to think it through.
3. Propose: `/openspec-propose` creates `openspec/changes/<name>/`
   (proposal, delta specs, design, tasks).
4. Implement: `/openspec-apply-change` works through `tasks.md`.
5. Check: `bun run format && bun run check && bun run build`. `check` runs the
   tests. A UI change needs a component test. If sync is touched, also verify the
   lane cover popup by hand (open both windows and randomize from each).
6. Archive: `/openspec-archive-change` merges delta specs into `openspec/specs/`.
   Do this on the same branch, before merging.
7. Merge into `develop` with `git merge --no-ff`.
8. Never edit `openspec/specs/` directly; go through a change.

Import from `@/` instead of `../`, and end page component names in `Page`
(`HomePage.vue`). ESLint enforces the first.

Tests sit beside their source as `*.test.ts`, and their shared helpers in
`src/testing/`. Run them with `bun run test`, or `bun run test --coverage` to
measure coverage too.

Known issues to pick from: "Known issues" in
`openspec/changes/archive/2026-11-15-add-baseline-specs/proposal.md`.

## SonarQube

After a merge to `develop`, run `mise run sonar` on `develop`. It needs
`SONAR_HOST_URL` and `SONAR_TOKEN` in `.env`; copy `.env.example` to start.
Never commit either value, as this repo is public.

The task runs the tests with coverage first and sends the result along. A failing
test stops it. The scan itself only reports and blocks nothing.

## Release

1. On `develop`, bump `version` in `package.json` and commit
   `chore: bump to version X.Y.Z`.
2. On `main`, run `git merge --ff-only develop`. If it fails, a song pack was not
   merged back: merge `main` into `develop` and try again.
3. Push both branches. Netlify builds and deploys `main`.

`netlify.toml` sets the build command and `BUN_VERSION`, and overrides the Netlify
dashboard. The first release with Bun must wait until a deploy preview of `develop`
passes. Until then `main` keeps building with its old setup.
