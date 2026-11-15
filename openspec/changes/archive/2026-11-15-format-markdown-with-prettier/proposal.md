# Proposal

## Why

`yarn check` (`prettier . --check`) fails whenever markdown lands unformatted. The OpenSpec CLI, `/openspec-*` skills and agents write `.md` files without prettier's style (no blank line after headings), so the gate trips on docs and specs rather than code. The documented workflow never says to run `yarn format`, so contributors hit the failure with no hint of the fix.

## What Changes

- Keep prettier formatting project markdown (`README.md`, `CONTRIBUTING.md`, `CLAUDE.md`, `openspec/**`). Formatted specs still pass `openspec validate --all`.
- Add tool-managed directories (`.agents/`, `.claude/`) to `.prettierignore`. `openspec update` and Claude Code rewrite these, so formatting them only makes churn.
- Make `yarn format` part of the documented check step in `CLAUDE.md` and `CONTRIBUTING.md`: run it after OpenSpec or an agent writes files, before `yarn check`.
- Commit the formatting pass already in the working tree (specs, archived changes, `CLAUDE.md`, `public/songs.json`) as one `chore:` commit, so later diffs stay clean.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. Tooling and docs only; app behavior is unchanged (`skip_specs: true`).

## Impact

- `.prettierignore`, `CLAUDE.md`, `CONTRIBUTING.md`.
- One-time whitespace diff across `openspec/**/*.md` and `public/songs.json` (arrays collapsed to one line). No data values change; song IDs are unaffected.
