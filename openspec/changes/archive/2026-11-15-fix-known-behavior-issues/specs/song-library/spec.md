# Spec Delta

## MODIFIED Requirements

### Requirement: Custom song override takes precedence

The system SHALL use a custom song list stored in browser local storage in place of the bundled list whenever one is present, parses as a JSON array, and passes song entry validation.

#### Scenario: Valid override stored

- **WHEN** songs are loaded and local storage holds a JSON array of valid songs
- **THEN** the system uses the stored songs and does not fetch the bundled list

#### Scenario: Corrupt override stored

- **WHEN** the stored override is not valid JSON or not an array
- **THEN** the system falls back to the bundled list

#### Scenario: Stored override with invalid entries

- **WHEN** the stored override is an array but an entry fails song entry validation
- **THEN** the system falls back to the bundled list

## REMOVED Requirements

### Requirement: Upload custom song list

**Reason**: It accepted any JSON array, so a malformed song crashed rendering later.
**Migration**: Replaced by "Upload validated custom song list", which keeps the same upload behavior and rejects invalid entries.

## ADDED Requirements

### Requirement: Upload validated custom song list

The Config tab SHALL let the user upload a `.json` file. A file whose name does not end in `.json` SHALL be rejected with "Please upload a JSON file." A JSON file that is not an array SHALL be rejected with an error message. A file with an entry that fails song entry validation SHALL be rejected with an error naming the entry's position and the failing field. A rejected file SHALL NOT be persisted. An accepted file SHALL replace the active song list and be persisted as the override.

#### Scenario: Upload valid array

- **WHEN** the user uploads `my-songs.json` containing a JSON array of valid songs
- **THEN** the active song list is replaced, the override is persisted, and the source shows "custom : my-songs.json"

#### Scenario: Upload wrong extension

- **WHEN** the user uploads `songs.txt`
- **THEN** the system shows "Please upload a JSON file." and keeps the current list

#### Scenario: Upload non-array JSON

- **WHEN** the user uploads a `.json` file containing an object
- **THEN** the system shows an error and keeps the current list

#### Scenario: Upload with invalid entry

- **WHEN** the uploaded array's third entry has no `album`
- **THEN** the system shows an error naming song 3 and `album`, keeps the current list, and does not change the stored override

### Requirement: Song entry validation

Every song entry SHALL be an object with a non-empty string `title`, an array of strings `artists`, an `album` object with string `name` and `code`, a `charts` object whose keys are CASUAL, NORMAL, HARD or EXPERT and whose values are numbers, and an array of strings `tags`. Other fields SHALL NOT be checked.

#### Scenario: Valid entry

- **WHEN** an entry has all required fields with the right types
- **THEN** it passes validation

#### Scenario: Unknown difficulty key

- **WHEN** an entry's `charts` has a key `MASTER`
- **THEN** it fails validation on `charts`

#### Scenario: Non-numeric rating

- **WHEN** an entry's `charts.HARD` is the string `"12"`
- **THEN** it fails validation on `charts`

### Requirement: Songs load once per window

Each window SHALL load its song list once when the page opens. Switching between the Randomizer and Config tabs SHALL NOT reload the song list.

#### Scenario: Switch tabs

- **WHEN** the main page is open and the user switches from Randomizer to Config and back
- **THEN** the song list is not fetched or reloaded again

### Requirement: Song list changes reach other windows

When one window uploads or resets the custom song list, every other open window of the app SHALL reload its song list using the normal source rules. Each window SHALL then show its current pick from the new list by song ID, and SHALL clear the pick if that song ID is not in the new list.

#### Scenario: Upload with second main tab open

- **WHEN** two main-page tabs are open and the user uploads a song list in one
- **THEN** the other tab reloads and shows the new list's albums and tags in its filters

#### Scenario: Current pick missing from new list

- **WHEN** a window shows a pick and the new song list has no song with that ID
- **THEN** that window clears its pick and shows its empty state
