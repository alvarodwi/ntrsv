# Spec Delta

## MODIFIED Requirements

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
