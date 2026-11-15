# Spec Delta

## Purpose

A small popup window showing the current pick. Placed over the top of the game's note lanes with an external always-on-top tool, its opaque body hides notes until they pass below it, acting like a fade-in (sudden) modifier.

## ADDED Requirements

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

Before any selection is known, the lane cover SHALL show a pulsing "Standing By" placeholder with the hint "Randomize from the main window" and no randomize control.

#### Scenario: Opened before any pick

- **WHEN** the lane cover opens and the main window has no pick
- **THEN** it shows "Standing By"

### Requirement: Active state

With a selection, the lane cover SHALL show the chart rating, difficulty name in its color, album code, song title, and artists, with a soft background glow in the difficulty color.

#### Scenario: Selection shown

- **WHEN** the selection is "Be My Star" EXPERT
- **THEN** the popup shows rating 15, "EXPERT" in violet, album `TTS`, title and artists, with a violet glow

### Requirement: Randomize from lane cover

In the active state, the lane cover SHALL offer a Randomize control that draws using the lane cover's own song list and the last filter snapshot it received, displays the result, and broadcasts it to the main window. It SHALL show the hint "Randomize from main page after changing filters".

#### Scenario: Re-roll from popup

- **WHEN** the user presses Randomize in the lane cover
- **THEN** a new chart is picked using the last synced filters, and the main page shows the same pick

#### Scenario: Filters changed in main without randomizing

- **WHEN** the user changes filters on the main page but does not randomize there, then randomizes in the lane cover
- **THEN** the lane cover draws using the older filters (known issue)

### Requirement: Lane cover loads its own song list

The lane cover SHALL load songs on open using the same source rules as the main page (custom override if stored, otherwise bundled). It SHALL NOT reload when the main page changes the song list.

#### Scenario: Override uploaded after popup opened

- **WHEN** the lane cover is open and the user uploads a new song list on the main page
- **THEN** the lane cover keeps its old list until reopened, and ignores selections for songs it does not have (known issue)
