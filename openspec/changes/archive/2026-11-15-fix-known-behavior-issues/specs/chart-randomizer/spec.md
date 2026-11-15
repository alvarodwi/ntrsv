# Spec Delta

## MODIFIED Requirements

### Requirement: Result display

The main page SHALL show the selected song title, artists, album name and all of its charts with ratings, highlighting the selected difficulty in its color (CASUAL olive, NORMAL amber, HARD red, EXPERT violet) and labelling it "selected". Before any pick, it SHALL show "Ready to Randomize". After a Randomize that found no candidates, it SHALL show a "No matches" state instead.

#### Scenario: Result shown

- **WHEN** the pick is "Be My Star" EXPERT
- **THEN** the page shows "Be My Star", its artists and album, all four charts, with EXPERT 15 highlighted in violet and labelled "selected"

#### Scenario: No matches shown

- **WHEN** the last Randomize on the main page found no candidates
- **THEN** the page shows "No matches" with a hint to change the filters, and no song

### Requirement: Randomize broadcasts to the lane cover

After a successful pick in the main window, the system SHALL broadcast the selection to the lane cover (see lane-sync). Filters reach the lane cover through their own sync, not as part of the pick.

#### Scenario: Pick in main window

- **WHEN** the user randomizes successfully on the main page
- **THEN** an open lane cover shows the same chart

## REMOVED Requirements

### Requirement: Empty pool keeps previous result

**Reason**: The stale result gave no feedback that nothing matched.
**Migration**: Replaced by "Empty pool clears result" below.

## ADDED Requirements

### Requirement: Empty pool clears result

When no candidate passes the filters, pressing Randomize on the main page SHALL NOT pick a chart. It SHALL clear the current pick, show the "No matches" state and broadcast a clear selection (see lane-sync). The "No matches" state SHALL stay until the next successful pick, a pick received from another window, or a filter change, after which the page shows the pick or "Ready to Randomize".

#### Scenario: Filters exclude everything

- **WHEN** a result is shown, the user sets filters that match no chart, and presses Randomize
- **THEN** the old result is removed, "No matches" is shown, and an open lane cover returns to standby

#### Scenario: Empty pool before any pick

- **WHEN** no result has been shown, the pool is empty, and the user presses Randomize
- **THEN** "No matches" is shown

#### Scenario: Filter change after no matches

- **WHEN** "No matches" is shown and the user changes a filter
- **THEN** the page shows "Ready to Randomize"

#### Scenario: Recover after no matches

- **WHEN** "No matches" is shown and the user widens the filters and presses Randomize
- **THEN** the new pick is shown
