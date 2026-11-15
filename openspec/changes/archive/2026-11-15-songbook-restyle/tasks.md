# Tasks

## 1. Tokens and fonts

- [x] 1.1 In `uno.config.ts`, replace Funnel fonts with Archivo (`weights: ['100..900']`, `widths: ['62..125']`) for both `display` and `ui` roles, and add paper and ink shortcuts or tokens for light and dark. Verify `yarn build` succeeds and the Archivo files appear under `public/assets/fonts`.
- [x] 1.2 Remove the unused Funnel font files from `public/assets/fonts`, then verify that `grep -ri funnel src uno.config.ts` returns nothing.
- [x] 1.3 Update `src/utils/difficultyClasses.ts` for the songbook treatments (ruled cell, band, solid fill, text only at large sizes). Verify each difficulty renders on the result row in both themes.

## 2. Main page shell

- [x] 2.1 Restyle `src/pages/Home.vue`:
  - ruled top bar with wordmark, tabs (Randomizer gold, Config purple), Use Lane Cover and the theme toggle with an `aria-label`;
  - remove the gradient haze, the frosted shell and the floating toggle;
  - mobile header with NTRSV, full name, version and the toggle;
  - footer with the version.

  Verify the app-shell and theme scenarios at 1440 and 390 widths.

- [x] 2.2 Rearrange `src/components/randomizer/RandomizerTab.vue`: result column with a full-width Randomize under it, filters to the right, and a sticky bottom Randomize below `md`. Verify the "Randomize control placement" scenarios, including the last tag toggle scrolling into view above the sticky bar.

## 3. Randomizer panels

- [x] 3.1 Restyle `src/components/randomizer/ResultPanel.vue` as a songbook entry:
  - large condensed rating numeral in the difficulty color;
  - difficulty name, title, and artist and album code on dot leaders;
  - the four charts on one ruled row, with the selected cell marked and labelled "selected";
  - empty and "No matches" states in the same style.

  Verify the result display scenarios for all three states.

- [x] 3.2 Restyle `src/components/randomizer/FilterPanel.vue` and `FilterSection.vue`: ruled sections, a segmented difficulty toggle, rating sliders with an exact range readout, FREE/PAID, album thumb-index tabs (vertical at `md` and up, horizontal row below), and tag toggles with `aria-pressed`. Reset stays visible only while filters differ from default. Verify the filter scenarios and keyboard focus visibility.

## 4. Config tab

- [x] 4.1 Restyle `src/components/config/ConfigTab.vue`, `SongUploadPanel.vue` and `SongPreviewPanel.vue` in ruled sections with square corners. Fix the `hover:border-purple/30d` typo. Verify that upload, reset, the error message, Shuffle and the sample-size line all still work and read correctly in both themes.

## 5. Lane cover

- [x] 5.1 Restyle `src/pages/LaneCover.vue`:
  - opaque `#0d0d0f` background;
  - a solid difficulty band instead of the glow;
  - the songbook entry in miniature;
  - the Randomize control kept;
  - the standby pulse kept.

  Verify the active, standby and no-match states in a 640x160 popup, with the main window and the popup open together and a randomize from each.

## 6. Integration checks

- [x] 6.1 Run `yarn format && yarn lint && yarn check && yarn build`, and verify that all pass.
- [x] 6.2 Screenshot the main page at 1440x900 and 390x844 in both themes, and the lane cover at 640x160. Run the impeccable detector on the changed files and fix its mechanical findings. Verify there is no clipping, overlap or contrast failure.
- [x] 6.3 Regenerate `DESIGN.md` and `.impeccable/design.json` from the built result, and verify that they describe the Songbook tokens.

## Workflow follow-up

- Archive the change with `/openspec-archive-change` in the same PR, before merging.
