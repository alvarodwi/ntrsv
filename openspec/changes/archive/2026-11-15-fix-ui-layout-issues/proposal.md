# Proposal

## Why

The baseline known-issues list left the UI and layout items for a follow-up. A few
are visible to users (wrong version on mobile, a broken dark-mode style on the Config
tab, a placeholder name when the site is installed as an app). The rest make style
changes risky: difficulty colors are copied into seven helper functions across three
files, and the filter Reset button only lands in the right spot by accident.

## What Changes

- **Mobile header shows the real version.** The mobile header reads the version from
  `package.json`, like the footer does, instead of a hardcoded `v1.2.0`.
- **Config tab active style in dark mode.** Fix the typo `dark:bg-purple:40` so the
  active Config tab gets its purple background in dark mode, matching how the active
  Randomizer tab gets gold.
- **Web app manifest.** Replace the template placeholders (`MyWebSite` / `MySite`)
  with the app's name, and make icon paths relative to the manifest so they still
  resolve if the app is ever served under a sub-path.
- **One source for difficulty colors.** The four difficulty colors (CASUAL `#9eac53`,
  NORMAL `#c78a03`, HARD `#f03055`, EXPERT `#cc7dfa`) become UnoCSS theme colors.
  The seven copy-pasted switch helpers in `FilterPanel`, `ResultPanel` and
  `LaneCover` are replaced by one shared class map. Rendered colors do not change.
- **Reset button containing block.** The filter panel becomes the explicit
  positioning parent for the Reset button. Its position does not change.
- **Record intended mobile layout.** Below `md` the main page shows only the
  Randomizer tab, with no tab switcher and no "Use Lane Cover" control. This was
  listed as a known issue but is intended. The new `app-shell` spec states it as a
  requirement.

Checked and dropped:

- Absolute asset paths (known issue 17). A test build with `--base /sub/` showed
  Vite already rewrites the favicon, manifest and font URLs in `index.html` and the
  generated CSS. The only paths it does not rewrite are inside `site.webmanifest`,
  and the manifest fix above covers those.

Out of scope: rating bounds and the slider double write (14), the `access` filter
and other dead code (9-12), README song count (18).

## Capabilities

### New Capabilities

- `app-shell`: the main page frame around the tabs: header (desktop and mobile),
  tab switcher, footer version, mobile layout, and installed-app metadata.

### Modified Capabilities

<!-- none: difficulty colors, Reset placement and the lane cover control keep their
     specified behavior -->

## Impact

- Code: `src/pages/Home.vue`, `src/pages/LaneCover.vue`,
  `src/components/randomizer/{FilterPanel,ResultPanel}.vue`, `uno.config.ts`,
  `public/site.webmanifest`, plus one new shared module for difficulty classes.
- No new dependencies, no protocol or data changes.
