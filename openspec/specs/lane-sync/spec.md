# lane-sync Specification

## Purpose

Keeps the main page and the lane cover showing the same pick, and gives the lane cover the main page's filters, using same-origin browser messaging with no server.

## Requirements

### Requirement: Same-origin broadcast channel

The windows SHALL exchange messages over a browser broadcast channel named `ntrsv-lane`. Messages reach every other same-origin window or tab with the app open, not the sender. Message types are `RESULT`, `SYNC_RESULT`, `CLEAR_RESULT`, `REQUEST_STATE` and `SYNC_FILTER`.

#### Scenario: Two app tabs open

- **WHEN** two main-page tabs and one lane cover are open
- **THEN** a selection broadcast from one window reaches both other windows

### Requirement: Selection messages

A selection SHALL be sent as `RESULT` (new pick) or `SYNC_RESULT` (state reply) with payload `{ songId, difficulty }`. A receiving window SHALL display that chart if it knows the song ID, and SHALL ignore the message silently otherwise. A successful pick SHALL send exactly one `RESULT`.

#### Scenario: Known song

- **WHEN** a window receives `RESULT` for a song ID in its list
- **THEN** it displays that song and difficulty

#### Scenario: Unknown song

- **WHEN** a window receives `RESULT` for a song ID not in its list
- **THEN** it keeps its current display and shows no error

#### Scenario: Duplicate broadcast

- **WHEN** a window makes a successful pick
- **THEN** it sends `RESULT` once for that pick, with no duplicate

### Requirement: Filter snapshot messages

`SYNC_FILTER` SHALL carry `{ difficulties, tags, albums, minRating, maxRating, includePaid }`. A receiving window SHALL replace its filters with the snapshot. The main page SHALL send it whenever its filters change and in reply to `REQUEST_STATE`. Applying a received snapshot SHALL NOT cause the receiving window to send `SYNC_FILTER`.

#### Scenario: Filter edit without randomize

- **WHEN** the user toggles a filter on the main page
- **THEN** the main page sends `SYNC_FILTER` with its new filters, and an open lane cover adopts them

#### Scenario: Reset filters

- **WHEN** the user presses Reset on the main page
- **THEN** the main page sends `SYNC_FILTER` with the default filters

#### Scenario: Main page randomizes

- **WHEN** the main page randomizes successfully and its filters have not changed
- **THEN** it sends `RESULT` and no `SYNC_FILTER`

#### Scenario: No echo between main tabs

- **WHEN** two main-page tabs are open and the user changes a filter in one
- **THEN** the other tab adopts the filters and does not send `SYNC_FILTER` back

#### Scenario: PAID off reaches the lane cover

- **WHEN** the user turns PAID off on the main page and then presses Randomize on the lane cover
- **THEN** the lane cover's snapshot has `includePaid: false` and its pick is a chart of a `free` song

### Requirement: Opening handshake

On open, after loading songs, the lane cover SHALL send `REQUEST_STATE`. An open main page SHALL reply with `SYNC_RESULT` (only if it has a pick) followed by `SYNC_FILTER`, whichever tab it is showing.

#### Scenario: Popup opened after a pick

- **WHEN** the main page has a pick and the lane cover opens
- **THEN** the lane cover shows that pick and adopts the main page filters

#### Scenario: Popup opened before a pick

- **WHEN** the main page has no pick and the lane cover opens
- **THEN** the lane cover receives only `SYNC_FILTER` and stays in standby

#### Scenario: Main page on Config tab

- **WHEN** the main page was opened straight to the Config tab, or is showing it, and the lane cover opens
- **THEN** the main page still replies with its pick and filters

### Requirement: Song identity across windows

Windows SHALL identify songs only by the generated song ID, so both windows MUST load the same song list to stay in sync.

#### Scenario: Same data in both windows

- **WHEN** both windows load the same song source
- **THEN** every song ID matches and selections sync correctly

### Requirement: Clear selection message

A window whose pick is cleared because Randomize found no candidates SHALL send `CLEAR_RESULT` with no payload. A receiving window SHALL clear its displayed pick and show its empty state.

#### Scenario: Main page pool empties

- **WHEN** the main page randomizes with no matching chart while a lane cover shows a pick
- **THEN** the main page sends `CLEAR_RESULT` and the lane cover returns to standby

#### Scenario: Clear with nothing shown

- **WHEN** a window with no pick receives `CLEAR_RESULT`
- **THEN** it stays in its empty state
