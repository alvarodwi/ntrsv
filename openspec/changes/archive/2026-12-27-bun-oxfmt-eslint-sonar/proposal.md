# Proposal

## Why

The sibling Vue projects (`shiniri`, `edelweiss`, `kirihari`) share a stricter ESLint config, Oxfmt and hand-run SonarQube scans. This repo still has Prettier, a looser ESLint config that allows `any`, and no Sonar. It is also a good place to trial Bun instead of Yarn Berry, as `kirihari` already does.

## What Changes

- **BREAKING (contributors)**: Bun `1.5.0` replaces Yarn as package manager and also runs Vite, ESLint and vue-tsc. It is pinned in `mise.toml`. Yarn's files go.
- Oxfmt `0.84.0` replaces Prettier, at the same width of 100 and with class sorting still on.
- shiniri's ESLint config replaces the current one, with no rule relaxed. The code changes to fit it, including `Home.vue` and `LaneCover.vue` becoming `HomePage.vue` and `LaneCoverPage.vue`.
- `check` widens from formatting only to formatting, lint and typecheck. A `.githooks/pre-commit` hook runs it.
- `mise run sonar` scans `develop` into the SonarQube project `ntrsv`. It reports and blocks nothing.
- `develop` becomes the trunk, and a release fast-forwards `main` to it. Song packs are the exception: they still go to `main` by PR, and `main` is then merged back into `develop`.

Out of scope:

- Tests and coverage, which are the next change. Until then the Sonar gate may be red on coverage, and that is accepted.
- Fixing what the first Sonar scan reports.
- Dependency upgrades.
- Netlify settings. The owner changes them in the dashboard before the first release that contains Bun.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. Tooling, types, file names and docs only; app behavior is unchanged (`skip_specs: true`).

## Impact

- Tooling: `package.json`, `bun.lock`, `bunfig.toml`, `mise.toml`, `.oxfmtrc.json`, `eslint.config.js`, `tsconfig.node.json`, `uno.config.ts`, `sonar-project.properties`, `.env.example`, `.gitignore`, `.githooks/pre-commit`. Removed: `yarn.lock`, `.yarnrc.yml`, `.prettierrc`, `.prettierignore`.
- Code: types in `songService.ts`, `songDraftStore.ts` and `SongTable.vue`; one promise in the home page; two page renames and their router imports; one class order in `FilterPanel.vue`.
- Docs: `CLAUDE.md`, `CONTRIBUTING.md`.
- Deployment: `main` keeps building with Yarn until the first release after this change.
