# lane-cover Specification

## Purpose

A small popup window showing the current pick. Placed over the top of the game's note lanes with an external always-on-top tool, its opaque body hides notes until they pass below it, acting like a fade-in (sudden) modifier.

## Requirements

### Requirement: Open lane cover popup

The main page SHALL offer a "Use Lane Cover" control (visible at `md` width and above) that opens the `#/lane` route in a named popup window `lane-cover`, 640x160 pixels, centered horizontally on the main window and 84 pixels below its top edge. Opening again SHALL reuse the same named window.

#### Scenario: Open popup

- **WHEN** the user presses "Use Lane Cover" on a desktop-width window
- **THEN** a 640x160 popup opens at the lane route, centered on the main window and offset 84px from its top

#### Scenario: Mobile width

- **WHEN** the viewport is below the `md` breakpoint
- **THEN** the "Use Lane Cover" control is not shown

### Requirement: Opaque lane-blocking body

The lane cover SHALL fill its window with an opaque near-black background, always in dark style regardless of the main page theme, with its content anchored to the bottom edge. Always-on-top behavior SHALL be provided by the user's OS or an external tool, not by the app.

#### Scenario: Positioned over lanes

- **WHEN** the user pins the popup always-on-top over the upper part of the game lanes
- **THEN** notes are hidden while under the popup and appear only below its bottom edge

### Requirement: Standby state

Before any selection is known, and after its selection is cleared, the lane cover SHALL show a pulsing "Standing By" placeholder with the hint "Randomize from the main window" and no randomize control.

#### Scenario: Opened before any pick

- **WHEN** the lane cover opens and the main window has no pick
- **THEN** it shows "Standing By"

#### Scenario: Main page found no matches

- **WHEN** the lane cover shows a pick and the main page randomizes with no matching chart
- **THEN** the lane cover returns to "Standing By"

#### Scenario: Picked song removed from song list

- **WHEN** the lane cover shows a pick and the song list changes so that song no longer exists
- **THEN** the lane cover returns to "Standing By"

### Requirement: Active state

With a selection, the lane cover SHALL show the chart rating, difficulty name in its color, album code, song title, and artists, with a solid ruled band in the difficulty color marking the pick.

#### Scenario: Selection shown

- **WHEN** the selection is "Be My Star" EXPERT
- **THEN** the popup shows rating 15, "EXPERT" in violet, album `TTS`, title and artists, with a violet band

#### Scenario: Background stays opaque

- **WHEN** a selection is shown
- **THEN** the popup background stays opaque near-black, with no translucent glow or blur behind the content

### Requirement: Randomize from lane cover

In the active state, the lane cover SHALL offer a Randomize control that draws using the lane cover's own song list and the main page's current filters, displays the result, and broadcasts it to the main window. When no chart matches, it SHALL keep its current pick and SHALL show "No charts match the current filters" in place of its hint, until its next pick, a received pick, or a filter change.

#### Scenario: Re-roll from popup

- **WHEN** the user presses Randomize in the lane cover
- **THEN** a new chart is picked using the current main page filters, and the main page shows the same pick

#### Scenario: Filters changed in main without randomizing

- **WHEN** the user changes filters on the main page but does not randomize there, then randomizes in the lane cover
- **THEN** the lane cover draws using the new filters

#### Scenario: No match in lane cover

- **WHEN** the main page filters match no chart and the user presses Randomize in the lane cover
- **THEN** the lane cover keeps its pick, shows "No charts match the current filters", and sends no selection

#### Scenario: Notice cleared by filter change

- **WHEN** the no-match notice is shown and the main page filters change
- **THEN** the notice is removed

### Requirement: Lane cover loads its own song list

The lane cover SHALL load songs on open using the same source rules as the main page (custom override if stored, otherwise bundled). It SHALL reload its song list when another window applies or resets the custom song list, then show its current pick from the new list by song ID.

#### Scenario: Override uploaded after popup opened

- **WHEN** the lane cover is open and the user imports a song list on the main page and confirms Apply
- **THEN** the lane cover reloads and uses the new list without being reopened, and selections for songs in the new list display

#### Scenario: Override reset after popup opened

- **WHEN** the lane cover is open with a custom list and the user resets to the bundled list on the main page
- **THEN** the lane cover reloads and uses the bundled list

#### Scenario: Editor changes applied after popup opened

- **WHEN** the lane cover is open and the user edits a song in a draft and confirms Apply on the main page
- **THEN** the lane cover reloads and uses the applied list without being reopened
