# Tasks

Work on a branch from `develop`.

## 1. Locale-aware tag sort

- [x] 1.1 In `src/stores/songStore.ts`, change the `.sort()` in `allTags` to `.sort((a, b) => a.localeCompare(b))`. Verify: with a custom list tagged `Vocal`, `battle` and `Event`, the filter panel shows `battle`, `Event`, `Vocal`; with the default list, the order is still Battle, Event, Menu, Story, TTStar, Vocal.
- [x] 1.2 Make the same change to `draftTags` in `src/components/config/SongTable.vue`. Verify: while editing that custom list, the tag suggestions appear in the same order.

## 2. Integration check

- [x] 2.1 Run `bun run format && bun run check && bun run build`. Verify: all pass, and the only source changes are the two sorts.

## Workflow follow-up

- Archive with `/openspec-archive-change` on the branch, then merge into `develop` with `--no-ff`.
- Run `mise run sonar` on `develop` and confirm that both `typescript:S2871` findings are closed.
