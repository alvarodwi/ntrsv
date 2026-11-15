# Design

## Context

Current state, as it relates to the issues in proposal.md:

- `randomizerStore.randomize()` stores `selected` and posts `RESULT`. Then
  `RandomizerTab` / `LaneCover` call `useLaneSync().emitSelection()`, which sets the
  module-level `selected` ref and posts `RESULT` again. The UI reads only the
  `useLaneSync` ref. On an empty pool, only the store's copy is cleared.
- `useLaneSync().init()` sets `laneChannel.onmessage`. It runs on each `RandomizerTab`
  mount on the main page, and after the song load in `LaneCover`.
- `SYNC_FILTER` is posted only from `RandomizerTab.randomize()` and `syncState()`.
- `FilterPanel`, `SongUploadPanel` and `LaneCover` each call `loadSongs()` on mount.
  `customLoaded` in `SongUploadPanel` is local state.
- `loadSongsFromFile` checks only `Array.isArray` before it persists the upload.

## Goals / Non-Goals

**Goals:**

- One owner for the displayed pick and one place that posts selection messages.
- Keep sync logic inside `useLaneSync`, song loading inside `songStore` /
  `songService`, and the draw inside `randomizerStore`.

**Non-Goals:**

- Typing `laneChannel` or reworking the message protocol beyond `CLEAR_RESULT`.
- Validating the bundled `songs.json` (there is nothing to fall back to).
- Removing an invalid stored override from local storage.

## Decisions

### D1. `useLaneSync.selected` is the only pick; `randomizerStore` only draws

`randomizerStore` drops its `selected` state and its channel post. `randomize()`
returns `Candidate | null` and sets a `noMatch` flag (`true` on empty, `false` on a
pick). Callers act on the result:

- Main page (`RandomizerTab`): a pick calls `lane.emitSelection()`. No pick calls a
  new `lane.emitClear()`, which sets `selected = null` and posts `CLEAR_RESULT`.
- Lane cover: a pick calls `lane.emitSelection()`. No pick does nothing more, and the
  template shows the notice from `randomizer.noMatch`.

`useLaneSync.apply()` (received pick) and the filter watcher (D2) reset `noMatch`.
`CLEAR_RESULT` sets `selected = null` on the receiver.
`ResultPanel` shows "No matches" when `!selected && randomizer.noMatch`, and
"Ready to Randomize" otherwise.

The alternative was to keep the pick in the store and have `useLaneSync` read it.
That moves display state into a store that both pages already treat as a pure
draw, and it still leaves two writers. Rejected.

### D2. Filter sync is a watcher in `useLaneSync.init()`, with an echo guard

`init()` adds a deep `watch` on the serialized filter snapshot. On change, it resets
`noMatch` and posts `SYNC_FILTER`, unless the snapshot equals the last one applied
from the channel (`lastApplied`, kept as a JSON string and set in `applyFilter`).
The same code runs in both windows. The lane cover never edits filters, so its
watcher always matches `lastApplied` and stays silent. A main tab that receives
another tab's snapshot also stays silent. Set order survives the round trip because
`new Set(array)` keeps insertion order. `emitFilterSync()` and the post-pick
`SYNC_FILTER` are removed.

The alternative was a role flag (main vs. lane) that decides who may emit. That
would still loop between two main tabs. Rejected.

### D3. `init()` runs once per page

`init()` moves out of `RandomizerTab` into `Home.vue` (on mount) and stays in
`LaneCover.vue` (after the song load). This prevents duplicate watchers when the
Randomizer tab remounts. It also lets the main page answer `REQUEST_STATE` while
the Config tab is shown (lane-sync "Opening handshake").

### D4. `songStore.load()` owns loading; pages call it once

`songStore` gets `isCustom` state and a `load()` action. `loadSongs()` returns
`{ songs, isCustom }`, where `isCustom` is true only if a valid override was used.
`Home.vue` and `LaneCover.vue` call `load()` on mount. `FilterPanel` and
`SongUploadPanel` stop loading. `SongUploadPanel` reads `songs.isCustom` instead of
local `customLoaded`, calls `songs.load()` on reset, and sets `songs` and `isCustom`
on upload. `SongPreviewPanel` reshuffles when `songs.songs` changes, so it fills in
after a late load or a reload from another window.

### D5. Cross-window song changes use the `storage` event

The override already lives in local storage, which all windows share. The browser
fires `storage` in every other same-origin window when the key is set or removed.
It does not fire in the window that made the change, which updates itself. A new
`onCustomSongsChange(cb)` in `songService` filters the event by
`CUSTOM_SONGS_KEY` (or `key === null` for `clear()`). Both pages call
`songs.load()` from it.

The alternative was a `SONGS_CHANGED` channel message. It adds protocol surface for
something the platform already reports, and it would fire even when the stored
value did not change. Rejected.

### D6. The pick is re-resolved when the song list changes

`useLaneSync.init()` also watches `songStore.songs`. When the list changes, a
current pick is replaced with `byId(selected.song.id)`, or cleared if that ID is
missing. This covers the window that uploaded and every window reloaded by D5. No
message is sent, because each window derives the same IDs from the same data.

### D7. Hand-written entry validation in `songService`

`validateSongs(raw: unknown[])` checks the fields in the song-library spec. On the
first failure it throws `Error("Song <n>: invalid <field>")` with a 1-based `n`.
`loadSongsFromFile` calls it before `saveCustomSongs`, so a rejected file is never
persisted. `loadCustomSongData` calls it and returns `null` on failure, which falls
back to the bundled list. No schema library: the check is about 20 lines, and adding
a dependency for it fails the lifecycle cost test.

## Risks / Trade-offs

- [The deep watcher fires on every slider tick and posts each time] → Messages are
  tiny and local. Accept it, with no debounce.
- [An invalid stored override left by an older version means bundled songs load
  while `isCustom` is false, so Reset is disabled and the stale key stays] →
  Uploading a valid file overwrites it. Rare. Accept it.
- [A `RESULT` that arrives before a window's songs finish loading is ignored] → Same
  as today. The lane cover requests state only after its load finishes.
- [Two main tabs that both change filters at the same moment can briefly disagree]
  → Last write wins on each side. Accept it, since this is a single-user tool.

## Migration Plan

Static deploy. Both windows load the same bundle, so the protocol change needs no
compatibility handling. Roll back by reverting the commit.
