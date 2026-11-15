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

A chart SHALL be eligible only if it passes every filter: access, album, tag, difficulty and rating.

#### Scenario: Combined filters

- **WHEN** album `TTS`, tag `Vocal`, difficulty EXPERT and rating 15-19 are set
- **THEN** only EXPERT charts rated 15-19 of `TTS` songs tagged `Vocal` are eligible

#### Scenario: Access combined with tag

- **WHEN** PAID is off and tag `Vocal` is active
- **THEN** only charts of `free` songs tagged `Vocal` are eligible

### Requirement: Reset filters

The system SHALL show a Reset control only while any filter differs from default (a difficulty, album or tag selected, rating range not 1-19, or PAID off). Reset SHALL clear difficulties, albums and tags, restore the rating range to 1-19, and turn PAID back on.

#### Scenario: Reset shown and used

- **WHEN** a tag is active and the user presses Reset
- **THEN** all filters return to default and the Reset control is hidden

#### Scenario: Reset after PAID off

- **WHEN** PAID is off and no other filter is set
- **THEN** the Reset control is shown, and pressing it turns PAID back on and hides the control

### Requirement: Filters are not persisted

Filter state SHALL live only in memory for the current window and reset to defaults on reload.

#### Scenario: Reload clears filters

- **WHEN** the user sets filters and reloads the page
- **THEN** all filters are back to default

### Requirement: Access filter

The filter panel SHALL show an Access section between Rating and Albums with a FREE and a PAID chip. FREE SHALL always be on and SHALL NOT be toggleable. PAID SHALL be on by default and toggleable. While PAID is off, songs with access `paid` SHALL NOT be eligible. While PAID is on, songs of both access levels are eligible.

#### Scenario: Default pool includes paid songs

- **WHEN** the filter panel opens with default filters
- **THEN** FREE and PAID are both on, and `free` and `paid` songs are eligible

#### Scenario: PAID turned off

- **WHEN** the user turns PAID off
- **THEN** only songs with access `free` are eligible

#### Scenario: FREE cannot be turned off

- **WHEN** the user presses the FREE chip
- **THEN** FREE stays on and eligibility does not change

### Requirement: Paid-only albums follow the access filter

While PAID is off, every album chip whose songs in the active list all have access `paid` SHALL be disabled. Turning PAID off SHALL deselect those albums. Turning PAID back on SHALL re-enable them without reselecting them. Albums with at least one `free` song and all tag chips SHALL NOT be affected.

#### Scenario: Paid-only album disabled

- **WHEN** PAID is off and album `TTS_EP_V1` has only paid songs
- **THEN** the `TTS_EP_V1` chip is disabled and cannot be selected, and the `TTS` chip (which has free songs) stays usable

#### Scenario: Selected paid-only album deselected

- **WHEN** albums `TTS` and `TTS_EP_V1` are selected and the user turns PAID off
- **THEN** `TTS_EP_V1` is deselected and `TTS` stays selected

#### Scenario: PAID turned back on

- **WHEN** PAID was turned off (deselecting `TTS_EP_V1`) and the user turns it back on
- **THEN** the `TTS_EP_V1` chip is enabled again and not selected

#### Scenario: Tags not affected

- **WHEN** PAID is off
- **THEN** every tag chip stays enabled, and a tag that matches only paid songs yields no eligible charts
