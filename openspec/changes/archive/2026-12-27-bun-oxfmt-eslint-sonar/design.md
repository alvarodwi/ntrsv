# Design

## Context

See proposal.md - Why. Constraints that shape the approach:

- Netlify deploys every push to `main`. Its build command is set in the dashboard, not in the repo, and can't be read from here.
- The repo is public.
- There is no test suite, so behavior is verified by hand.

A trial in a scratch copy of `main` found:

| Check                                 | Result                                                                                                         |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `bun install` next to `yarn.lock`     | Six main packages checked (Vite, Vue, ESLint, UnoCSS, TypeScript, Pinia) keep their locked versions            |
| Blocked install scripts               | One, `unrs-resolver`. Lint works without it                                                                    |
| Vite dev and build with `bun = true`  | Dev server answers and the build passes. HMR was not tried                                                     |
| Oxfmt                                 | Changes one source file, `FilterPanel.vue` (class order). `songs.json` and all Markdown stay the same          |
| `songs.json` expanded, then formatted | Identical to the committed file, so the song editor's download still formats cleanly                           |
| shiniri's ESLint config               | 15 findings: 12 `no-explicit-any`, 1 floating promise, 1 page name, and `uno.config.ts` outside every tsconfig |
| `uno.config.ts` in the node tsconfig  | Type error: `dark: 'class'` is not a UnoCSS option. The build output is byte-identical without the line        |

## Goals / Non-Goals

**Goals:**

- Each tool swap is its own commit, so Bun can be reverted alone if the trial fails.
- `bun run check` passes with no `eslint-disable` and no relaxed rule.

**Non-Goals:**

- CI enforcement.
- Test or coverage configuration, placeholders included.

## Decisions

**Bun as runtime too, not only as package manager.** `bunfig.toml` sets `[run] bun = true`, as in `kirihari`, so Node isn't needed locally. Alternative: keep Node for Vite. Rejected, because it keeps two toolchains and trials less. The trial fails if Netlify can't build with Bun, or if dev or HMR misbehaves.

**One lockfile.** `yarn.lock` seeds `bun.lock` and is then deleted. Keeping both would let them drift.

**Oxfmt formats the whole repo from the root.** Unlike shiniri there is no `ui/` folder, so no `format:docs` script. It ignores `.agents/` and `.claude/`, as `.prettierignore` does. `public/` stays formatted, because `songs.json` is edited by hand there.

**shiniri's ESLint config as the base.** It is the newest version. Dropped: the `.wrangler` ignore, the `public/**` ignore, the test-only overrides, and the vue-router entry in the promise allow-list, as nothing here navigates in code. Kept: the `src/utils/**` and `src/services/**` import limits, with messages that don't point to a missing CLAUDE.md section.

**Typing raw songs.** No cast to `Song` before validation, since the data may be wrong.

- In `songService.ts`, unvalidated input is `unknown` and gets narrowed. After `validateSongs` it is a raw song type: `Song` with an optional `id`.
- `DraftSong` lists the known fields as optional with `unknown` values. `album` and `charts` are optional or null objects with `unknown` values, because the table reads and writes inside them.
- Unknown extra keys in an imported file must still survive a round trip, and validation messages must stay the same.

**Sonar runs by hand, on `develop` only.** The server keeps one branch per project, so scanning another branch would replace `develop`'s results. Only the `sonar` task loads `.env`, as in `kirihari`, so other tasks never see the token. `projectVersion` comes from `package.json`, since Sonar counts new code from the last version change. Coverage is not excluded: the gate may be red until tests exist.

**Tracked hook, no husky.** An earlier change (`format-markdown-with-prettier`) rejected a pre-commit hook because husky adds a dependency. `.githooks/` with `core.hooksPath` adds none.

**`develop` as trunk, with a song pack exception.** Song packs touch only `public/songs.json` (and the README song count if stated) and should go live at once, so they branch from `main` and merge there. `main` is then merged back into `develop`; otherwise the next release can't fast-forward. Alternative: packs through `develop`. Rejected, because a pack would wait for, or ship with, unreleased code.

## Risks / Trade-offs

- [Netlify may not detect the text `bun.lock`: its docs name only `bun.lockb`] → `main` gets no Bun release until the dashboard is set and a deploy preview passes.
- [`main` and `develop` use different tools until the first release] → A pack branch cut from `main` carries `main`'s own Yarn docs and scripts, so it stays consistent.
- [Merging `main` back is forgotten after a pack] → The release step uses `--ff-only`, which fails instead of dropping the pack.
- [Typing changes alter upload or draft behavior] → Check the `song-library` and `song-editor` scenarios by hand (task 3.5).
- [The Sonar server's address leaks into the public repo] → It lives only in the gitignored `.env`; task 4.3 checks tracked files.

## Migration Plan

1. Merge this change into `develop`. Nothing deploys.
2. The owner fills in `.env` and runs `mise run sonar` on `develop`.
3. The owner sets Netlify's build command and `BUN_VERSION`, and a deploy preview passes.
4. Release: fast-forward `main` to `develop`.

Rollback: before step 4, revert the commits on `develop`. After it, republish the previous deploy in Netlify, restore the dashboard's build command, and revert the Bun commit. Later commits use `bun run` in scripts, the hook, the Sonar task and docs, so those lines go back to Yarn too.
