# Tasks

## 1. Prettier scope

- [x] 1.1 Add `.agents/` and `.claude/` to `.prettierignore`. Verify: `npx prettier . --list-different` lists no paths under either directory, and `yarn check` passes.
- [x] 1.2 Run `yarn format` so the whole tree is normalized, including this change's own artifacts. Verify: `yarn check` passes and `openspec validate --all` reports 0 failures.
- [x] 1.3 Confirm `public/songs.json` changed only in whitespace. Verify: `git diff --ignore-all-space --stat public/songs.json` shows no changes, or `node -e` deep-equals the `HEAD` version against the working copy.
- [x] 1.4 Rewrite the Known issues lists in `archive/2026-11-15-add-baseline-specs/proposal.md` as one `# | Area | Issue` table. Lists starting at 9 and 13 right after a label line are paragraph continuations in CommonMark, so prettier merged them. Keep the issue numbers, because later changes cite them. Verify: all 18 rows are present, and `yarn check` and `openspec validate --all` pass.

## 2. Docs

- [x] 2.1 In `CLAUDE.md` § Checks, change the command to `yarn format && yarn lint && yarn check && yarn build`. Add one line saying that OpenSpec and agents write unformatted markdown, so run `yarn format` before `yarn check`, and that `.agents/` and `.claude/` are tool-managed and ignored. Verify: `yarn check` passes on the edited file.
- [x] 2.2 Mirror the check command in `CONTRIBUTING.md` (flow A step 3, flow B step 5). Verify: both steps list `yarn format` before `yarn check`, and `yarn check` passes.

## Workflow follow-up

- Commit the formatting pass as `chore: format markdown and json with prettier`, separate from the ignore and docs commit. Commit only when the user asks.
- Archive with `/openspec-archive-change` in the same PR.
