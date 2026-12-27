# Tasks

One commit per group. The working tree already holds unrelated edits (`.gitignore`'s `.obsidian/` lines, `openspec/config.yaml`, untracked tool folders); leave them out of these commits.

## 1. Bun replaces Yarn

- [x] 1.1 Run `bun install` with `yarn.lock` present to create `bun.lock`, then delete `yarn.lock` and `.yarnrc.yml`, and remove `packageManager` from `package.json`. Verify: `bun install --frozen-lockfile` passes, and every direct dependency has the version `yarn.lock` had.
- [x] 1.2 Add `bunfig.toml` with `[run] bun = true`, and `mise.toml` pinning `bun = "1.5.0"`. Replace the Yarn block in `.gitignore` if nothing else needs it. Verify: `bun run build` passes, and in `bun run dev` an edit to a component shows up without a reload.
- [x] 1.3 Replace the Yarn commands in `CLAUDE.md` and `CONTRIBUTING.md` with `bun run`. Verify: `git grep -i yarn` finds only `openspec/changes/`.

## 2. Oxfmt replaces Prettier

- [x] 2.1 Add `oxfmt` pinned at `0.84.0` and `.oxfmtrc.json` (`semi: false`, `singleQuote: true`, `printWidth: 100`, `sortTailwindcss: {}`, ignoring `.agents/**` and `.claude/**`). Remove `prettier`, `prettier-plugin-tailwindcss`, `.prettierrc` and `.prettierignore`; keep `eslint-config-prettier`. Set `format` to `oxfmt` and `check` to `oxfmt --check`. Verify: after `bun run format`, `bun run check` passes, `public/songs.json` is unchanged, and `FilterPanel.vue` is the only source file changed.
- [x] 2.2 Update the text that names Prettier in `CLAUDE.md` and the `toSongsJson` comment in `songService.ts`. Verify: `git grep -i prettier` finds only `eslint-config-prettier`, `bun.lock` and `openspec/changes/`.

## 3. ESLint config, code fixes and one `check`

- [x] 3.1 `git mv` `Home.vue` to `HomePage.vue` and `LaneCover.vue` to `LaneCoverPage.vue`, and update the router's imports. Verify: `bun run build` passes, and `#/` and `#/lane` both open.
- [x] 3.2 Replace `eslint.config.js` with shiniri's, minus the parts design.md drops. Remove the dependencies this leaves unused: check `@eslint/js`, `eslint-plugin-unused-imports`, `globals`, `typescript-eslint`, `@typescript-eslint/eslint-plugin` and `@typescript-eslint/parser`. Add `uno.config.ts` to `tsconfig.node.json` and delete its invalid `dark: 'class'` line. Verify: no parsing error remains, and dark mode still toggles.
- [x] 3.3 Replace the 12 `any`s in `songService.ts`, `songDraftStore.ts` and `SongTable.vue` as design.md describes, and handle the floating promise in `HomePage.vue`: decide whether a failed `songs.load()` is already handled, and use `void` only if it is. Verify: `bun run lint` passes with no `eslint-disable`.
- [x] 3.4 Add `typecheck` (`vue-tsc -b`), set `lint` to `eslint . --max-warnings 0`, and set `check` to `oxfmt --check && bun run lint && bun run typecheck`. Add an executable `.githooks/pre-commit` that runs `bun run check` from the repo root and unsets Git's local env vars, as kirihari's does. Document in `CLAUDE.md` and `CONTRIBUTING.md`: the routine `bun run format && bun run check && bun run build`, `git config core.hooksPath .githooks` once per clone, `@/` instead of `../`, and the `Page` suffix. Verify: `shellcheck .githooks/pre-commit` passes, and a commit with a badly formatted file is stopped.
- [x] 3.5 Check by hand that behavior is unchanged. Upload a valid list, a `{}`, a file with a missing `album`, and one with an extra unknown key: messages match the `song-library` spec and the extra key survives a download. In the editor, edit every column, add rows, start a new album, apply and reset. With the main window and the lane cover open together, randomize from each. Verify: every step works with no console error.

## 4. Sonar

- [x] 4.1 Add `.env` and `.scannerwork/` to `.gitignore`, then `.env.example` with empty `SONAR_HOST_URL=` and `SONAR_TOKEN=`. Verify: `git check-ignore .env .scannerwork` lists both.
- [x] 4.2 Add `sonar-project.properties` (`sonar.projectKey=ntrsv`, `sonar.sources=src`, and shiniri's ignore of `typescript:S9383`), with no test or coverage settings. Add the `sonar` task to `mise.toml`, modelled on kirihari's: load `.env` for this task only, stop unless on `develop` with both variables set, run `bun install --frozen-lockfile`, then `bunx @sonar/scan@5.1.0` with `sonar.projectVersion` from `package.json`. Verify: `mise run sonar` on this branch stops with a clear message.
- [x] 4.3 Document the scan in `CONTRIBUTING.md`: run it after a merge to `develop`; it blocks nothing, and the gate may be red on coverage until tests exist. Verify: no tracked file holds the server's address or a token.

## 5. Branch model

- [x] 5.1 Rewrite the flows in `CONTRIBUTING.md`, and the matching lines in `CLAUDE.md`. Code changes branch from `develop` and merge back with `--no-ff`. Song packs (`public/songs.json`, plus the README count) branch from `main`, go to `main` by PR, and `main` is then merged into `develop`. A release bumps the version on `develop`, then runs `git merge --ff-only develop` on `main`. State that the first release with Bun waits for the Netlify settings and a passing deploy preview. Verify: both files agree, and neither says code changes go straight to `main`.

## 6. Integration check

- [ ] 6.1 From a clean clone of the branch, run `bun install --frozen-lockfile && bun run check && bun run build`, and run `openspec validate --all` in the repo. Verify: all pass.

## Workflow follow-up

- Archive with `/openspec-archive-change` on this branch, then merge into `develop` with `--no-ff`.
- Owner: push `develop`, fill in `.env`, run `mise run sonar`, and set up Netlify before the first release.
- Next change: tests and coverage, after its own grilling. It adds `test` to `check`, and the coverage path and test exclusions to Sonar.
