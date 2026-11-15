# song-filtering Specification

## Purpose

Lets the user narrow the pool of charts the randomizer draws from by difficulty, rating range, album and tag.

## Requirements

### Requirement: Difficulty filter

The system SHALL offer toggles for CASUAL, NORMAL, HARD and EXPERT. With none selected, all difficulties pass. With one or more selected, only charts of a selected difficulty pass.

#### Scenario: No difficulty selected

- **WHEN** no difficulty toggle is active
- **THEN** charts of every difficulty are eligible

#### Scenario: HARD and EXPERT selected

- **WHEN** HARD and EXPERT are active
- **THEN** only HARD and EXPERT charts are eligible

### Requirement: Rating range filter

The system SHALL offer min and max rating sliders, each from 1 to 19, defaulting to 1 and 19. A chart passes when its rating is within the range inclusive. Moving min above max SHALL raise max to match, and moving max below min SHALL lower min to match.

#### Scenario: Range applied

- **WHEN** min is 10 and max is 14
- **THEN** only charts rated 10 through 14 are eligible

#### Scenario: Min pushed past max

- **WHEN** max is 12 and the user sets min to 15
- **THEN** both min and max become 15

### Requirement: Album filter

The system SHALL list one toggle per distinct album code in the active song list. With none selected, all albums pass. With one or more selected, a song passes if its album code is selected.

#### Scenario: One album selected

- **WHEN** only `TTS` is active
- **THEN** only songs from album `TTS` are eligible

### Requirement: Tag filter

The system SHALL list one toggle per distinct tag in the active song list, sorted alphabetically. With none selected, all songs pass. With one or more selected, a song passes if it has at least one selected tag.

#### Scenario: Tags match any

- **WHEN** `Vocal` and `Battle` are active
- **THEN** songs tagged `Vocal` or `Battle` (or both) are eligible

### Requirement: Filters combine with AND

A chart SHALL be eligible only if it passes every filter: album, tag, difficulty and rating.

#### Scenario: Combined filters

- **WHEN** album `TTS`, tag `Vocal`, difficulty EXPERT and rating 15-19 are set
- **THEN** only EXPERT charts rated 15-19 of `TTS` songs tagged `Vocal` are eligible

### Requirement: Reset filters

The system SHALL show a Reset control only while any filter differs from default (a difficulty, album or tag selected, or rating range not 1-19). Reset SHALL clear difficulties, albums and tags and restore the rating range to 1-19.

#### Scenario: Reset shown and used

- **WHEN** a tag is active and the user presses Reset
- **THEN** all filters return to default and the Reset control is hidden

### Requirement: Access filter is not exposed

The access (free/paid) filter SHALL NOT be shown to the user and SHALL NOT affect eligibility (known half-wired feature).

#### Scenario: Paid songs eligible

- **WHEN** songs have access `paid`
- **THEN** they are eligible like `free` songs, and no access filter is visible

### Requirement: Filters are not persisted

Filter state SHALL live only in memory for the current window and reset to defaults on reload.

#### Scenario: Reload clears filters

- **WHEN** the user sets filters and reloads the page
- **THEN** all filters are back to default
