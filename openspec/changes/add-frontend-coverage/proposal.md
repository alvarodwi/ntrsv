# Proposal

## Why

The repo has no tests, so every change is checked by hand and SonarQube shows 0% coverage (393 lines to cover on 2026-12-27). The sibling projects `shiniri` and `edelweiss` reached 80% with component tests that mount the real app; this change does the same here.

## What Changes

- Vitest, happy-dom and `@vue/test-utils` run tests on Bun through `bun run test`.
- Component and unit tests bring the frontend to at least 80% of lines overall, `.vue` files included.
- `bun run check` also runs the tests, so the pre-commit hook does too.
- `mise run sonar` measures coverage and sends it to SonarQube.
- `CLAUDE.md` and `CONTRIBUTING.md` describe the tests instead of saying there are none.

Out of scope:

- A coverage threshold in `check`, and CI.
- Tests in a real browser, and screenshot comparisons.
- New or changed app behavior. The one exception is a small, obvious bug that contradicts a spec; see design.md.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. Tooling, tests and docs only; specified behavior is unchanged (`skip_specs: true`).

## Impact

- Dev dependencies: `vitest`, `@vitest/coverage-istanbul`, `@vue/test-utils`, `happy-dom`.
- Tooling: `package.json`, `bun.lock`, `vite.config.ts`, `eslint.config.js`, `sonar-project.properties`, `mise.toml`, `.gitignore`.
- New files: `src/**/*.test.ts` and `src/testing/`. The app never imports either.
- Docs: `CLAUDE.md`, `CONTRIBUTING.md`, and the comment in `.githooks/pre-commit`.
