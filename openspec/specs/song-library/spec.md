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

The system SHALL let the user clear the custom override, which reloads the bundled list. Reset SHALL ask for confirmation first. The reset control SHALL be disabled when no override is active or while a song editor draft is open.

#### Scenario: Reset with override active

- **WHEN** an override is active and the user presses Reset and confirms
- **THEN** the override is removed from storage, the bundled list is loaded, and the source shows "default : /songs.json" linking to the bundled file

#### Scenario: Reset cancelled

- **WHEN** an override is active and the user presses Reset and cancels the confirmation
- **THEN** the override and the active list are unchanged

#### Scenario: Reset without override

- **WHEN** no override is active
- **THEN** the Reset control is disabled

#### Scenario: Reset while drafting

- **WHEN** an override is active and a song editor draft is open
- **THEN** the Reset control is disabled

#### Scenario: Override after reload

- **WHEN** an override is active and the page is reloaded
- **THEN** the source shows "custom : override.json" because the original filename is not persisted

### Requirement: Song ID assignment

Every loaded song SHALL receive an ID unique within the list, derived only from its title. The ID SHALL be the title slug. If a title has no Latin letters or digits, its slug SHALL be the title itself, trimmed and lowercased. The same title SHALL give the same ID on every load and in every window. An `id` field in the data SHALL be ignored.

#### Scenario: Data has no ids

- **WHEN** songs without `id` fields are loaded
- **THEN** each song's ID is its slugified title (e.g. "Be My Star" becomes `be-my-star`)

#### Scenario: Title slug taken by explicit id

- **WHEN** a song titled "Other" has `id` `be-my-star` and another song titled "Be My Star" has no `id`
- **THEN** their IDs are `other` and `be-my-star`, with no suffix

#### Scenario: Title without Latin letters or digits

- **WHEN** a list with a song titled "星" is loaded twice, or in two windows
- **THEN** the song's ID is `星` each time

#### Scenario: Untouched songs keep their IDs

- **WHEN** the active list has a song with an explicit `id` and one titled "星", and the user edits the tags of a third song and presses Apply
- **THEN** the review lists only the third song, as changed

#### Scenario: Duplicate titles

- **WHEN** two songs share a title
- **THEN** the list fails song entry validation and no IDs are assigned

### Requirement: Song entry validation

Every song entry SHALL be an object with:

- a string `title` with at least one character that is not a space
- a non-empty array of strings `artists`
- an `album` object with string `name` and `code`
- an `access` of `free` or `paid`
- a `charts` object with exactly the keys CASUAL, NORMAL, HARD and EXPERT, each an integer from 1 to 19
- an integer `sortNumber`
- an array of strings `tags`

Across the list, title slugs and sort numbers SHALL be unique, and each album code SHALL map to one album name. A list-level failure SHALL name the later entry. Other fields SHALL NOT be checked.

#### Scenario: Valid entry

- **WHEN** an entry has all required fields with the right types
- **THEN** it passes validation

#### Scenario: Blank title

- **WHEN** an entry's `title` is `"  "`
- **THEN** it fails validation on `title`

#### Scenario: Unknown difficulty key

- **WHEN** an entry's `charts` has a key `MASTER`
- **THEN** it fails validation on `charts`

#### Scenario: Non-numeric rating

- **WHEN** an entry's `charts.HARD` is the string `"12"`
- **THEN** it fails validation on `charts`

#### Scenario: Missing difficulty

- **WHEN** an entry's `charts` has no EXPERT key
- **THEN** it fails validation on `charts`

#### Scenario: Rating out of range

- **WHEN** an entry's `charts.HARD` is `20` or `12.5`
- **THEN** it fails validation on `charts`

#### Scenario: Invalid access

- **WHEN** an entry's `access` is `"premium"`
- **THEN** it fails validation on `access`

#### Scenario: Empty artists

- **WHEN** an entry's `artists` is `[]`
- **THEN** it fails validation on `artists`

#### Scenario: Duplicate title slug

- **WHEN** song 5 has title "Be My Star" and song 9 has title "be my star!"
- **THEN** validation fails naming song 9 and `title`

#### Scenario: Titles without Latin letters or digits

- **WHEN** a list has the titles "星" and "月"
- **THEN** they do not clash and the list passes validation

#### Scenario: Duplicate sort number

- **WHEN** songs 3 and 7 both have `sortNumber` 3
- **THEN** validation fails naming song 7 and `sortNumber`

#### Scenario: Album code with two names

- **WHEN** song 2 has album `{code: "TTS", name: "TRACING THE STARS"}` and song 6 has `{code: "TTS", name: "TTS"}`
- **THEN** validation fails naming song 6 and `album`

#### Scenario: Bundled list

- **WHEN** the bundled `songs.json` is validated
- **THEN** it passes

### Requirement: Songs load once per window

Each window SHALL load its song list once when the page opens. Switching between the Randomizer and Config tabs SHALL NOT reload the song list.

#### Scenario: Switch tabs

- **WHEN** the main page is open and the user switches from Randomizer to Config and back
- **THEN** the song list is not fetched or reloaded again

### Requirement: Song list changes reach other windows

When one window resets the custom song list or applies a song editor draft, every other open window of the app SHALL reload its song list using the normal source rules. Each window SHALL then show its current pick from the new list by song ID, and SHALL clear the pick if that song ID is not in the new list. The window that made the change SHALL do the same with its own pick.

#### Scenario: Upload with second main tab open

- **WHEN** two main-page tabs are open and the user imports a song list in one and confirms Apply
- **THEN** the other tab reloads and shows the new list's albums and tags in its filters

#### Scenario: Current pick missing from new list

- **WHEN** a window shows a pick and the new song list has no song with that ID
- **THEN** that window clears its pick and shows its empty state

#### Scenario: Picked song deleted in editor

- **WHEN** the main page shows a pick and the user deletes that song in a draft and confirms Apply
- **THEN** the main page and an open lane cover both clear the pick
