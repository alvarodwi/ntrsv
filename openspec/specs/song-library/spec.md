# song-library Specification

## Purpose

Provides the list of songs and charts the randomizer works on, either from the bundled dataset or from a user-supplied override stored in the browser.

## Requirements

### Requirement: Bundled song list

The system SHALL load songs from `songs.json` served at the app's base URL when no custom override is stored. Each song has a title, artists, an album (name and code), an access level (`free` or `paid`), charts mapping difficulty (CASUAL, NORMAL, HARD, EXPERT) to a numeric rating, a sort number, and tags.

#### Scenario: No override stored

- **WHEN** the app loads songs and no custom override exists in browser storage
- **THEN** the system fetches the bundled `songs.json` and uses its songs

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

### Requirement: Reset to bundled list

The system SHALL let the user clear the custom override, which reloads the bundled list. The reset control SHALL be disabled when no override is active.

#### Scenario: Reset with override active

- **WHEN** an override is active and the user presses Reset
- **THEN** the override is removed from storage, the bundled list is loaded, and the source shows "default : /songs.json" linking to the bundled file

#### Scenario: Reset without override

- **WHEN** no override is active
- **THEN** the Reset control is disabled

#### Scenario: Override after reload

- **WHEN** an override is active and the page is reloaded
- **THEN** the source shows "custom : override.json" because the original filename is not persisted

### Requirement: Song ID assignment

Every loaded song SHALL receive an ID unique within the list. A string `id` field in the data SHALL be kept if not already used. Otherwise the ID SHALL be the slugified title; on collision, the title slug plus first-artist slug, then a numeric suffix. A song with an empty title slug SHALL get a random UUID.

#### Scenario: Data has no ids

- **WHEN** songs without `id` fields are loaded
- **THEN** each song's ID is its slugified title (e.g. "Be My Star" becomes `be-my-star`)

#### Scenario: Duplicate titles

- **WHEN** two songs share a title
- **THEN** the second gets `<title-slug>-<artist-slug>`, and further duplicates get a numeric suffix

### Requirement: Library preview

The Config tab SHALL show a random sample of up to 3 songs from the active list with title, artists, album code, access level and each chart's difficulty and rating, plus the total song count. A Shuffle control SHALL draw a new sample.

#### Scenario: Shuffle preview

- **WHEN** the user presses Shuffle
- **THEN** a new random sample of up to 3 distinct songs is shown with "Sample size: 3 out of N songs"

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
