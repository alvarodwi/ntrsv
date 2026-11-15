# Design

## Context

See proposal.md for motivation and specs/ for the required behavior. Current state:

- `filterStore` has `access: Set<string>`, which starts empty, and `toggleAccess`.
  `reset()` puts `'free'` into the set. The panel's hidden block disables the FREE
  chip. Neither `randomizerStore.getCandidates()` nor `FilterSnapshot` reads the
  set.
- `FilterPanel` recomputes `allTags` / `allAlbums`, although `songStore` already has
  getters for both. It also hardcodes the 1/19 bounds in `hasActiveFilters`.
- Each slider has `v-model.number` and an `@input` that calls `setMinRating` /
  `setMaxRating`, so every input writes twice.
- `channel.ts` exports a raw `BroadcastChannel`. `useLaneSync` and `LaneCover.vue`
  call `postMessage` with untyped object literals. `onmessage` destructures
  `event.data` as `any`.
- Bundled data: every `free` song is in album `TTS`. The other six albums are all
  `paid`.

## Goals / Non-Goals

**Goals:**

- The access filter works end to end: UI, candidate selection, Reset, snapshot and
  lane sync.
- Each of these has a single owner: rating bounds, "filters are default", and the
  tag/album lists.
- Lane messages are type-checked against `LaneEvent` when they are sent and when
  they are received.

**Non-Goals:**

- Runtime validation of incoming channel messages. Every window comes from the same
  origin and the same deploy.
- Changing how difficulty fallback classes work in `LaneCover.vue`. Unknown
  difficulty keys from uploads still need them.
- Disabling tags by access.

## Decisions

### Access state is one boolean, `includePaid`

FREE is locked on, so only PAID carries any state. `access: Set<string>` and
`toggleAccess` are replaced by `includePaid: boolean` (default `true`) and
`setIncludePaid(v)`. The snapshot field has the same name.

- Alternative: keep a `Set<'free' | 'paid'>` with `'free'` always in it. It's more
  general, but it adds an invariant to enforce and nothing reads the extra
  generality. If a later change unlocks FREE, it can move back to a set then.

### Paid-only albums come from a song store getter

`songStore` gets a `paidOnlyAlbums` getter: a `Set` of album codes whose songs are
all `paid`. It lives next to `allAlbums` because it is derived from the same list.

- `setIncludePaid(false)` removes those codes from `filter.albums` in the same
  action, so the deselect happens before the snapshot watcher runs and only one
  `SYNC_FILTER` goes out.
- The panel disables a chip when `!filter.includePaid && songs.paidOnlyAlbums.has(code)`.
- `toggleAlbum` gets no guard of its own. The disabled button is the only entry
  point, and applying a received snapshot sets fields directly, already pruned by
  the sender.

### Access check sits at song level in `getCandidates`

The check is `filter.includePaid || song.access === 'free'`, run next to the album
and tag checks, before charts are expanded. Access is a song attribute, as album and
tag are.

### Bounds and the "is default" check live in the filter store

`filterStore.ts` exports `RATING_MIN = 1` and `RATING_MAX = 19`. State defaults and
`reset()` use them, and the panel binds them to the sliders' `min` / `max`.

- A new `hasActiveFilters` getter replaces the panel's computed version and also
  counts `includePaid === false`.
- The store owns the defaults, so it owns the check against them too. A separate
  `utils/rating.ts` would split that knowledge across two files.

### Sliders write once

The sliders change from `v-model.number` + `@input` to `:value` + `@input` calling
the setter. The setters already clamp the other end of the range, which `v-model`
alone would skip.

### Typed channel helpers

`channel.ts` keeps the `BroadcastChannel` private. It exports
`postLaneEvent(event: LaneEvent)` and `onLaneEvent(handler: (event: LaneEvent) => void)`.

- `onLaneEvent` assigns `onmessage`, which keeps today's one handler per page.
- `useLaneSync` switches on `event.type`, so the union narrows `payload` with no
  casts.
- `LaneSelectionPayload.difficulty` becomes `Difficulty`, and `FilterSnapshot` gains
  `includePaid: boolean`.
- Alternative: cast `event.data as LaneEvent` and leave the sends as they are.
  Rejected because send sites stay unchecked, and they are where a field typo would
  slip through.

### Dead files are deleted, not kept

`src/style.css` and `src/assets/*` have no importers (verified by grep). Git history
keeps them if they are ever needed.

## Risks / Trade-offs

- [The song list changes while PAID is off, and a selected album becomes paid-only]
  → The album stays selected, the pool may be empty, and "No matches" shows. This is
  rare (it needs a custom upload) and is not data loss. Turning PAID on or pressing
  Reset clears it.
- [Paid-only detection depends on the active list] → An uploaded list that mixes
  access levels within an album keeps that album enabled. This is correct, because
  the album still has free songs.
- [`onLaneEvent` overwrites rather than adds handlers] → Same as today. Each page
  calls `init()` once, and `LaneCover` only sends messages.

## Migration Plan

Static deploy. Both windows load the same bundle, so the new snapshot field needs no
version handling. To roll back, revert the merge.
