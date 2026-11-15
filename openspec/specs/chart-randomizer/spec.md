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

### Requirement: Empty pool keeps previous result
When no candidate passes the filters, pressing Randomize SHALL NOT pick a chart and SHALL NOT broadcast a selection. The previously shown result SHALL remain on screen with no "no matches" message (known issue).

#### Scenario: Filters exclude everything
- **WHEN** a result is shown, the user sets filters that match no chart, and presses Randomize
- **THEN** the old result stays displayed and no message is shown

#### Scenario: Empty pool before any pick
- **WHEN** no result has been shown and the pool is empty
- **THEN** the empty "Ready to Randomize" state stays displayed

### Requirement: Result display
The main page SHALL show the selected song title, artists, album name and all of its charts with ratings, highlighting the selected difficulty in its color (CASUAL olive, NORMAL amber, HARD red, EXPERT violet) and labelling it "selected". Before any pick, it SHALL show "Ready to Randomize".

#### Scenario: Result shown
- **WHEN** the pick is "Be My Star" EXPERT
- **THEN** the page shows "Be My Star", its artists and album, all four charts, with EXPERT 15 highlighted in violet and labelled "selected"

### Requirement: Randomize broadcasts to the lane cover
After a successful pick in the main window, the system SHALL broadcast the selection and the current filter snapshot to the lane cover (see lane-sync).

#### Scenario: Pick in main window
- **WHEN** the user randomizes successfully on the main page
- **THEN** an open lane cover shows the same chart and receives the current filters
