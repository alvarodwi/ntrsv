# Spec Delta

## MODIFIED Requirements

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
