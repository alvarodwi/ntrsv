# Spec Delta

## Purpose

Keeps the main page and the lane cover showing the same pick, and gives the lane cover the main page's filters, using same-origin browser messaging with no server.

## ADDED Requirements

### Requirement: Same-origin broadcast channel

The windows SHALL exchange messages over a browser broadcast channel named `ntrsv-lane`. Messages reach every other same-origin window or tab with the app open, not the sender. Message types are `RESULT`, `SYNC_RESULT`, `REQUEST_STATE` and `SYNC_FILTER`.

#### Scenario: Two app tabs open

- **WHEN** two main-page tabs and one lane cover are open
- **THEN** a selection broadcast from one window reaches both other windows

### Requirement: Selection messages

A selection SHALL be sent as `RESULT` (new pick) or `SYNC_RESULT` (state reply) with payload `{ songId, difficulty }`. A receiving window SHALL display that chart if it knows the song ID, and SHALL ignore the message silently otherwise.

#### Scenario: Known song

- **WHEN** a window receives `RESULT` for a song ID in its list
- **THEN** it displays that song and difficulty

#### Scenario: Unknown song

- **WHEN** a window receives `RESULT` for a song ID not in its list
- **THEN** it keeps its current display and shows no error

#### Scenario: Duplicate broadcast

- **WHEN** a window makes a successful pick
- **THEN** it currently sends `RESULT` twice for the same pick (known issue); receivers end in the same state

### Requirement: Filter snapshot messages

`SYNC_FILTER` SHALL carry `{ difficulties, tags, albums, minRating, maxRating }`. A receiving window SHALL replace its filters with the snapshot. The main page SHALL send it after each successful pick it makes and in reply to `REQUEST_STATE`. Filter edits alone SHALL NOT send it.

#### Scenario: Main page randomizes

- **WHEN** the main page randomizes successfully
- **THEN** it sends `RESULT` and then `SYNC_FILTER` with its current filters

#### Scenario: Filter edit without randomize

- **WHEN** the user only toggles a filter on the main page
- **THEN** no message is sent

### Requirement: Opening handshake

On open, after loading songs, the lane cover SHALL send `REQUEST_STATE`. A main page that has shown the Randomizer tab SHALL reply with `SYNC_RESULT` (only if it has a pick) followed by `SYNC_FILTER`.

#### Scenario: Popup opened after a pick

- **WHEN** the main page has a pick and the lane cover opens
- **THEN** the lane cover shows that pick and adopts the main page filters

#### Scenario: Popup opened before a pick

- **WHEN** the main page has no pick and the lane cover opens
- **THEN** the lane cover receives only `SYNC_FILTER` and stays in standby

### Requirement: Song identity across windows

Windows SHALL identify songs only by the generated song ID, so both windows MUST load the same song list to stay in sync.

#### Scenario: Same data in both windows

- **WHEN** both windows load the same song source
- **THEN** every song ID matches and selections sync correctly
