# Proposal

## Why

Editing a custom song list can change the IDs of songs nobody touched. The review then lists them as both added and removed, and applying clears a pick of one. The coverage work found this and left it for its own change (`bugs.md` in the archived `add-frontend-coverage`).

There are two causes:

- The draft and the export drop an explicit `id`, but loading a list keeps it.
- A title without Latin letters or digits, such as `星`, has an empty slug and gets a random ID on every load. Two windows then disagree on its ID, so a pick of it never reaches the lane cover. A second such title is also refused as a duplicate.

## What Changes

- **BREAKING** for custom lists only: an `id` in the data is ignored. A song's ID always comes from its title.
- A title whose slug is empty uses the title itself as its slug, so its ID is the same on every load and in every window.
- A title of only spaces fails validation.
- IDs with an artist or number suffix are gone, as only an explicit `id` could cause them.

The bundled list has no explicit IDs, blank titles or empty slugs, so its IDs don't change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `song-library`: "Song ID assignment" derives every ID from the title, and "Song entry validation" refuses blank titles.

## Impact

- Code: `src/services/songService.ts` and its tests. The draft store and the song table get the fix through it.
- Stored custom lists: explicit IDs stop counting. A list with a blank title falls back to the bundled list.
- No new dependencies, and no change to the export format or the messages between windows.
