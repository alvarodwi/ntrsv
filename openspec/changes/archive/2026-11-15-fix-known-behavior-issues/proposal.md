# Proposal

## Why

The baseline specs record five behavior quirks marked "(known issue)". They make the
main page and the lane cover drift apart (stale filters, stale song list, duplicate
messages), hide the "nothing matches" case from the user, and let a malformed upload
crash rendering. Fixing them now, while the specs are fresh, turns each quirk into
intended behavior.

## What Changes

- **Single selection broadcast.** A successful pick sends exactly one `RESULT`. The
  current pick has one owner instead of two (randomizer store and lane sync).
- **Empty pool feedback.**
  - Main page: when Randomize finds no charts, the old result is cleared and a
    "No matches" state is shown. Open lane covers drop to standby. This uses a new
    `CLEAR_RESULT` message.
  - Lane cover: when its Randomize finds no charts, it keeps its pick and replaces its
    hint with "No charts match the current filters" until the next pick or filter change.
- **Live filter sync.** The main page broadcasts `SYNC_FILTER` on every filter change,
  not only after a pick. Applying a received snapshot is not re-broadcast. The lane
  cover hint "Randomize from main page after changing filters" is removed because it
  is no longer true.
- **Song list changes reach other windows.** Uploading or resetting a custom song list
  makes every other open window (lane cover, other main tabs) reload its song list.
  Each window re-resolves its current pick by song ID and drops to standby/ready if
  the song no longer exists.
- **One song load per window.** Each page loads songs once on open, not once per
  panel mount, so switching tabs no longer refetches. This is needed so the reload
  above has one path.
- **Upload validation.** Uploaded JSON is checked per entry for the fields rendering
  and filtering need. A bad entry rejects the file with an error that names the entry
  and the field. A stored override that fails the same check falls back to the
  bundled list, like a corrupt override does today.

Out of scope: UI style and layout issues (mobile tab switcher, hardcoded mobile
version, color duplication, reset button positioning, asset paths) and dead or
half-wired code (access filter, unused getters, channel typing), except where a
touched file needs it.

## Capabilities

### New Capabilities

<!-- none -->

### Modified Capabilities

- `lane-sync`: adds the `CLEAR_RESULT` message. A pick sends one `RESULT`. `SYNC_FILTER` is sent on every main-page filter change, and applying a received snapshot does not echo it.
- `chart-randomizer`: an empty pool clears the result, shows a "No matches" state and broadcasts a clear. Filters are no longer sent as part of a pick.
- `lane-cover`: Randomize uses live filters, the outdated hint is removed, an empty pool shows an inline notice, and the song list reloads when another window changes it.
- `song-library`: songs load once per window. Changes to the override propagate to other windows. Upload and stored override are validated per entry.

## Impact

- Code: `src/stores/randomizerStore.ts`, `src/stores/songStore.ts`,
  `src/composables/useLaneSync.ts`, `src/services/songService.ts`,
  `src/types/laneEvent.ts`, `src/pages/Home.vue`, `src/pages/LaneCover.vue`,
  `src/components/randomizer/{RandomizerTab,FilterPanel,ResultPanel}.vue`,
  `src/components/config/SongUploadPanel.vue`.
- Protocol: new `CLEAR_RESULT` message on `ntrsv-lane`. Both windows come from the same
  deploy, so there are no compatibility concerns.
- No new dependencies. Uses the browser `storage` event for cross-window song list changes.
