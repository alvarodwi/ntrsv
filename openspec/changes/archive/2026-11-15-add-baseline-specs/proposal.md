# Proposal

## Why

NTRSV (a song randomizer for the NIKKE "Tracing the Stars" rhythm minigame) has no specs. Capturing current behavior as a baseline gives future changes a contract to diff against and makes the odd decisions found during review visible instead of implicit.

## What Changes

- Document existing behavior **as-is** (including known quirks) across six capabilities. No code changes.
- Record known issues below so they can be addressed in follow-up changes. The specs describe today's behavior; they do not endorse it.

### Known issues (as-is behavior, candidates for follow-up changes)

| #   | Area                    | Issue                                                                                                                                                                                                 |
| --- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Behavior                | Each randomize broadcasts the selection twice (once from the randomizer store, once from the lane sync emitter), in both windows.                                                                     |
| 2   | Behavior                | The current pick lives in two places. When no chart matches, the randomizer clears its pick but the displayed pick stays, so the user sees a stale result and no "no matches" feedback.               |
| 3   | Behavior                | The lane cover only receives filter changes when the main window randomizes (or on its initial handshake). UI hint text works around this.                                                            |
| 4   | Behavior                | Uploading or resetting a custom song list does not notify an open lane cover; it keeps its old list and silently ignores selections for songs it does not know.                                       |
| 5   | Behavior                | Song loading is triggered separately by the filter panel, the upload panel, and the lane cover on mount. The result panel only has data because the filter panel loaded it. Switching tabs refetches. |
| 6   | Behavior                | Below the `md` breakpoint the tab switcher and "Use Lane Cover" button are hidden, so mobile users cannot reach the Config tab.                                                                       |
| 7   | Behavior                | The mobile header hardcodes `v1.2.0` while the package and footer report the real version (1.3.0).                                                                                                    |
| 8   | Behavior                | Song IDs are derived at load time from title slugs (songs.json has no ids), so both windows must normalize identical data in identical order to agree.                                                |
| 9   | Dead or half-wired code | The `access` (free/paid) filter exists in state and reset logic, but its UI is disabled (`v-if="false"`), it is ignored by candidate selection, and it is not part of the filter snapshot.            |
| 10  | Dead or half-wired code | `allTags` / `allAlbums` store getters are unused; the filter panel recomputes them.                                                                                                                   |
| 11  | Dead or half-wired code | Lane channel event types exist but the channel is untyped; selection payload difficulty is typed `string`.                                                                                            |
| 12  | Dead or half-wired code | Vite template leftovers: `src/style.css` is never imported; `src/assets/*` is unused.                                                                                                                 |
| 13  | Duplication / fragility | Difficulty color mapping is copy-pasted about six times across three components.                                                                                                                      |
| 14  | Duplication / fragility | Rating bounds 1/19 are hardcoded in store defaults, reset, active-filter detection, and both sliders. Sliders write twice (`v-model` plus `@input`).                                                  |
| 15  | Duplication / fragility | The filter reset button is `absolute` without a `relative` parent; it lands correctly only because `backdrop-blur` creates a containing block.                                                        |
| 16  | Duplication / fragility | Uploaded JSON is only checked for being an array; a malformed song crashes rendering instead of showing the upload error.                                                                             |
| 17  | Duplication / fragility | Font and icon paths are absolute (`/`) while code uses `BASE_URL`; breaks if deployed under a sub-path.                                                                                               |
| 18  | Duplication / fragility | README claims 35 songs; bundled data has 87.                                                                                                                                                          |

Intentional choices worth noting (not bugs):

- Randomization is uniform over matching charts (song + difficulty), not songs.
- Hash routing (for static hosting) and a fixed popup offset tuned to the game layout.

## Capabilities

### New Capabilities

- `song-library`: loading the bundled song list, custom override upload/reset persisted in the browser, song ID assignment, library preview.
- `song-filtering`: difficulty, rating range, album and tag filters, how they combine, and reset.
- `chart-randomizer`: candidate chart set, uniform draw, empty-result behavior, result display.
- `lane-cover`: the popup window used as an always-on-top lane blocker (fade-in effect), its layout, states and its own randomize action.
- `lane-sync`: cross-window message protocol between the main page and the lane cover.
- `theme`: light/dark theme selection and persistence.

### Modified Capabilities

<!-- none: no existing specs -->

## Impact

- Adds `openspec/specs/*` after archive. No code, API, or dependency changes.
