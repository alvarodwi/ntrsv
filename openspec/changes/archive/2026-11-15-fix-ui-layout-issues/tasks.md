# Tasks

## 1. App shell fixes

- [x] 1.1 In `src/pages/Home.vue`, replace the hardcoded `v1.2.0` in the mobile header with `v{{ version }}`; verify that below `md` the mobile header and footer show the same version as `package.json`
- [x] 1.2 In `src/pages/Home.vue`, fix `dark:bg-purple:40` to `dark:bg-purple/40` on the active Config tab; verify in dark mode at desktop width that the active Config tab has a purple background
- [x] 1.3 In `public/site.webmanifest`, set `name` to "NIKKE Tracing the Stars Random Selector" and `short_name` to "NTRSV", and make icon `src` paths relative; verify `yarn build` output `dist/site.webmanifest` has the new values and DevTools > Application > Manifest loads both icons

## 2. Difficulty colors

- [x] 2.1 Add `diff: { casual: '#9eac53', normal: '#c78a03', hard: '#f03055', expert: '#cc7dfa' }` to `theme.colors` in `uno.config.ts`; verify `yarn check` passes
- [x] 2.2 Create `src/utils/difficultyClasses.ts` with the `// @unocss-include` comment and a `Record<Difficulty, …>` holding the literal classes for `text`, `softBg`, `solidBg`, `card`, `button`, `filterOn`, `filterOff` (see design.md table, hex values swapped for `diff-*` tokens); verify `yarn check` passes
- [x] 2.3 Replace `difficultyFilterClass` in `FilterPanel.vue` with map lookups (its neutral `default:` fallback is dropped: the argument is typed `Difficulty`, so it was unreachable); verify each difficulty toggle looks the same on and off in both themes
- [x] 2.4 Replace `selectedDifficultyGlow` and `selectedDifficultyText` in `ResultPanel.vue` with map lookups, keeping the `gold` fallbacks; verify the selected chart's glow and label color for each difficulty
- [x] 2.5 Replace the four helpers in `LaneCover.vue` with map lookups, keeping the white fallbacks; verify the lane cover's rating text, difficulty badge, Randomize button and background glow for each difficulty
- [x] 2.6 Verify no difficulty hex is left outside `uno.config.ts` (`grep -rnE "9eac53|c78a03|f03055|cc7dfa" src` returns nothing) and the built CSS contains the `diff-*` classes the map uses (`grep -o "diff-[a-z]*" dist/assets/*.css | sort -u`)

## 3. Filter panel layout

- [x] 3.1 Add `relative` to the `<section>` in `FilterPanel.vue`; verify the Reset button still appears in the panel's top-right corner when a filter is active, at mobile and desktop widths

## 4. Integration check

- [x] 4.1 Run `yarn lint && yarn check && yarn build` and verify all pass (`yarn check` already failed on the base branch for untouched files such as `openspec/specs/*` and `public/songs.json`; every file this change touches passes Prettier)
- [x] 4.2 With the main page and lane cover open together, randomize from each and verify the difficulty colors match between windows

## Workflow follow-up

- Archive with `/openspec-archive-change` in the same PR, before merging; this creates `openspec/specs/app-shell/spec.md`.
