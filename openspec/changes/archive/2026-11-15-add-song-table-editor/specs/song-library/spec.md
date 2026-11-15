# Spec Delta

## MODIFIED Requirements

### Requirement: Song entry validation

Every song entry SHALL be an object with:

- a non-empty string `title`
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

#### Scenario: Duplicate sort number

- **WHEN** songs 3 and 7 both have `sortNumber` 3
- **THEN** validation fails naming song 7 and `sortNumber`

#### Scenario: Album code with two names

- **WHEN** song 2 has album `{code: "TTS", name: "TRACING THE STARS"}` and song 6 has `{code: "TTS", name: "TTS"}`
- **THEN** validation fails naming song 6 and `album`

#### Scenario: Bundled list

- **WHEN** the bundled `songs.json` is validated
- **THEN** it passes

### Requirement: Song ID assignment

Every loaded song SHALL receive an ID unique within the list. A string `id` field in the data SHALL be kept if not already used. Otherwise the ID SHALL be the slugified title. If that slug is already used by an explicit `id`, the ID SHALL be the title slug plus first-artist slug, then a numeric suffix.

#### Scenario: Data has no ids

- **WHEN** songs without `id` fields are loaded
- **THEN** each song's ID is its slugified title (e.g. "Be My Star" becomes `be-my-star`)

#### Scenario: Duplicate titles

- **WHEN** two songs share a title
- **THEN** the list fails song entry validation and no IDs are assigned

#### Scenario: Title slug taken by explicit id

- **WHEN** one song has `id` `be-my-star` and another song titled "Be My Star" by "T.T. Star" has no `id`
- **THEN** the second gets `be-my-star-t-t-star`, and further collisions get a numeric suffix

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

## REMOVED Requirements

### Requirement: Library preview

**Reason**: Replaced by the song table on the Config tab, which shows every song with all fields and the total count.
**Migration**: Use the song table (song-editor capability). Shuffle has no replacement.

### Requirement: Upload validated custom song list

**Reason**: Uploading replaced the active list with no review, beside the editor's draft path. File loading now opens a draft and goes through the same review and Apply.
**Migration**: Use Import in the song table (song-editor capability, "Import a file into a draft"). Field errors are reported at Apply and can be fixed in the grid.
