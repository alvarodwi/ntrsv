# Proposal

## Why

The first SonarQube scan reports two open findings, both `typescript:S2871`: tags are sorted with a bare `.sort()`. That compares UTF-16 code units, so in a custom song list or draft with mixed-case or accented tags, `Vocal` comes before `battle`. The `song-filtering` spec already requires tags to be sorted alphabetically.

## What Changes

- The tag toggles in the filter panel sort with `localeCompare`.
- The tag suggestions in the song editor sort the same way.

The order of the tags in the shipped `songs.json` does not change. The order follows the browser's locale, which is acceptable because it only affects display.

Out of scope: a shared sort helper, and any other cleanup in the two files.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. `song-filtering` already requires alphabetical order, and `song-editor` sets no order for tag suggestions (`skip_specs: true`).

## Impact

- `src/stores/songStore.ts`: the `allTags` getter.
- `src/components/config/SongTable.vue`: the `draftTags` computed.
