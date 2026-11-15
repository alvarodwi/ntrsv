# chart-randomizer Specification

## Purpose

Picks one random chart (a song plus one of its difficulties) from the charts that pass the current filters and shows it to the user.

## Requirements

### Requirement: Candidates are charts

The candidate pool SHALL contain one entry per (song, difficulty) chart that passes the current filters. A song with several eligible difficulties SHALL contribute several candidates.

#### Scenario: Song with multiple eligible charts

- **WHEN** a song's HARD and EXPERT charts both pass the filters
- **THEN** the pool contains two candidates for that song

### Requirement: Uniform draw over charts

Pressing Randomize SHALL pick one candidate uniformly at random from the pool. Repeat picks are allowed; there is no history or exclusion.

#### Scenario: Randomize with candidates

- **WHEN** the pool has N candidates and the user presses Randomize
- **THEN** each candidate has probability 1/N of being chosen

#### Scenario: Same chart twice

- **WHEN** the user presses Randomize twice
- **THEN** the same chart may be picked both times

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
