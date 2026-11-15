# Design

## Context

See proposal.md - Why. `.prettierrc` has no markdown overrides. `proseWrap` is at its default, `preserve`, so prettier only touches markdown structure (blank lines around headings and lists). It does not rewrap prose. Prettier 3 also skips `.gitignore`d paths, so `dist/`, `node_modules/` and `.codegraph/` are already out of scope.

## Goals / Non-Goals

**Goals:**

- `yarn check` fails only on real drift, and the docs say how to clear it.

**Non-Goals:**

- Pre-commit hooks or CI enforcement. No CI runs `yarn check` today; adding one is a separate decision.
- Changing prettier options.

## Decisions

**Format markdown rather than excluding it.**

- Alternative: add `*.md` or `openspec/` to `.prettierignore`. This is rejected. The tree is already formatted, so ignoring markdown now would let styles drift apart again, for no gain. The OpenSpec parser accepts the formatted output (`openspec validate --all`: 7/7 specs pass). The fix costs one `yarn format` per run of the workflow.
- Running `yarn format` before `yarn check` is the documented step. A pre-commit hook would also work, but it adds a dependency (husky or lint-staged) for a solo project.

**Ignore `.agents/` and `.claude/`.**

- `openspec update` regenerates the skill files in these directories, and Claude Code writes `.claude/settings.local.json`. Formatting files that a generator owns causes a diff on every regeneration.

## Risks / Trade-offs

- [`yarn format` also rewrites unrelated files someone left unformatted] → Accepted. This is the intended normalization, and `git diff` shows it before commit.
- [A future OpenSpec version may parse specs differently after formatting] → Run `openspec validate --all` as part of the check step whenever specs change.
