# song-editor Specification

## Purpose

Lets the user view, edit, add, remove and import songs in a table on the Config tab, review the result, make it the active song list, and export it as `songs.json`.

## Requirements

### Requirement: Song table view

The Config tab SHALL show the active song list as a read-only table sorted by sort number. Each row SHALL show sort number, title, artists, album code, access, the four chart ratings and tags. Chart column headers SHALL use their difficulty colors. A toolbar above the table SHALL show the song count, the source, and the Import, Export, Edit and Reset controls.

#### Scenario: Open Config tab

- **WHEN** the user opens the Config tab and no draft exists
- **THEN** the table lists every active song in sort number order with no editable cells, and the toolbar shows "87 songs" and "default : /songs.json"

### Requirement: Start a draft

An Edit control SHALL start a draft copied from the active song list, without a confirmation. While drafting, the table cells SHALL be editable, the toolbar SHALL show it is in draft mode, and the Edit, Export and Reset controls SHALL be replaced by Add rows, Discard and Apply.

#### Scenario: Press Edit

- **WHEN** the user presses Edit
- **THEN** the table becomes editable, holds the same songs as the active list, and the active list is unchanged

### Requirement: Import a file into a draft

An Import control SHALL let the user choose a `.json` file and open it as a draft. The active list SHALL NOT change until Apply. Rejections and handling:

- A file whose name does not end in `.json` SHALL be rejected with "Please choose a JSON file."
- A file that is not valid JSON, not an array, or holds a non-object entry SHALL be rejected with an error.
- Any other file SHALL become the draft. Missing or malformed fields SHALL show as empty cells and be reported at Apply.

#### Scenario: Import valid file

- **WHEN** the user imports `my-songs.json` containing valid songs
- **THEN** a draft opens with those songs and the active list is unchanged

#### Scenario: Import wrong extension

- **WHEN** the user imports `songs.txt`
- **THEN** the system shows "Please choose a JSON file." and no draft opens

#### Scenario: Import non-array JSON

- **WHEN** the user imports a `.json` file containing an object
- **THEN** the system shows an error and no draft opens

#### Scenario: Import file that breaks entry rules

- **WHEN** the user imports a file whose third song has no EXPERT chart
- **THEN** a draft opens with an empty EXPERT cell in row 3, and Apply reports song 3 and `charts` until it is filled

### Requirement: Import over an open draft

Importing while a draft with changes is open SHALL ask for confirmation before replacing it. Importing over an unchanged draft SHALL replace it at once.

#### Scenario: Import over a changed draft

- **WHEN** a draft with an edited cell is open and the user imports a file
- **THEN** the system asks for confirmation, and only on confirm replaces the draft with the file's songs

### Requirement: Draft persists across reload

The draft SHALL be saved in browser storage on every change, separate from the custom override. Reloading the page while a draft exists SHALL resume the draft. Saving the draft SHALL NOT cause other windows to reload their song list.

#### Scenario: Reload mid-draft

- **WHEN** the user edits a title in a draft and reloads the page
- **THEN** the Config tab opens in draft mode with the edited title

#### Scenario: Draft edit with lane cover open

- **WHEN** the lane cover is open and the user edits a cell in the draft
- **THEN** the lane cover does not reload and keeps its current pick

### Requirement: Editable song fields

While drafting, each row SHALL edit its fields with these controls:

- title: text input
- artists and tags: comma-separated text, trimmed, with empty entries dropped
- album: chosen from the albums in the draft, or a new album entered as code plus name
- access: free/paid toggle
- each chart: integer input
- sort number: integer input

Tag input SHALL suggest tags already in the draft. Fields the editor does not show SHALL be kept unchanged.

#### Scenario: Comma-separated artists

- **WHEN** the user enters `NieN, AmaLee,` as artists
- **THEN** the row's artists are `["NieN", "AmaLee"]`

#### Scenario: New album

- **WHEN** the user picks "new album" and enters code `TTS_EP_V3` and a name
- **THEN** the row's album is that code and name, and `TTS_EP_V3` becomes selectable for other rows

#### Scenario: Unknown field kept

- **WHEN** a draft row came from data with an extra field `note`
- **THEN** applying or exporting the draft keeps `note` with its value

### Requirement: Title rename warning

While drafting, editing the title of a song that exists in the active list SHALL show a warning that renaming changes the song's ID.

#### Scenario: Rename existing song

- **WHEN** the user changes "Be My Star" to "Be My Star (Remix)" in a draft
- **THEN** the row shows a warning that the song ID will change

### Requirement: Add and delete rows

While drafting, the user SHALL be able to add rows in bulk and delete any row. Add rows SHALL ask how many to add, defaulting to 10 (one song pack), and accept 1 to 50. New rows SHALL take consecutive sort numbers after the highest in the draft. The first new row SHALL be free and the rest paid, matching a pack of one free song plus paid songs.

#### Scenario: Add a pack

- **WHEN** the highest sort number in the draft is 87 and the user adds rows and accepts the default 10
- **THEN** ten empty rows with sort numbers 88 to 97 appear, 88 free and 89 to 97 paid, and the first new title is focused

#### Scenario: Add one row

- **WHEN** the user adds rows and enters 1
- **THEN** one empty free row appears

#### Scenario: Cancel or invalid count

- **WHEN** the user cancels the prompt or enters a value that is not a whole number from 1 to 50
- **THEN** no rows are added

#### Scenario: Delete row

- **WHEN** the user deletes a row
- **THEN** the row is removed from the draft and the active list is unchanged

### Requirement: Apply validates the draft

Apply SHALL validate the whole draft with song entry validation. On failure the system SHALL show an error naming the row position and the failing field, mark that row, and stay in draft mode without changing the active list.

#### Scenario: Invalid rating

- **WHEN** row 12 has HARD rating 20 and the user presses Apply
- **THEN** an error names song 12 and `charts`, row 12 is marked, and the active list is unchanged

### Requirement: Apply review and confirm

When the draft passes validation, Apply SHALL show a review before saving. The review SHALL list songs added, changed and removed compared with the active list, matched by song ID. It SHALL show the resulting JSON and offer Export of the draft. Confirming SHALL save the draft as the custom override, make it the active list and end the draft. The source SHALL then show "custom : <file name>" for an imported draft, otherwise "custom : edited". Cancelling SHALL return to the draft.

#### Scenario: Confirm apply

- **WHEN** the draft adds one song and the user presses Apply, then confirms
- **THEN** the review lists one added song, the active list now includes it, the draft ends, and the source shows "custom : edited"

#### Scenario: Confirm imported draft

- **WHEN** the draft came from importing `my-songs.json` and the user applies and confirms it
- **THEN** the source shows "custom : my-songs.json"

#### Scenario: Cancel review

- **WHEN** the review is shown and the user cancels
- **THEN** the draft stays open with its edits and the active list is unchanged

#### Scenario: Applied changes reach other windows

- **WHEN** a second main tab is open and the user confirms Apply
- **THEN** the second tab reloads and uses the applied list

### Requirement: Discard draft

Discard SHALL end the draft and return to the read-only table of the active list. When the draft differs from the active list, Discard SHALL ask for confirmation first. When it does not differ, Discard SHALL end the draft at once.

#### Scenario: Discard with changes

- **WHEN** the draft has an edited cell and the user presses Discard
- **THEN** the system asks for confirmation, and on confirm the draft is removed from storage and the table shows the active list

#### Scenario: Discard unchanged draft

- **WHEN** the draft equals the active list and the user presses Discard
- **THEN** the draft ends without a confirmation

### Requirement: Export JSON

The toolbar Export control SHALL download the active list as `songs.json`, and the review's Export SHALL download the draft under review. Export file format:

- songs sorted by sort number
- each song written without its `id`
- keys in the order title, artists, album, access, charts, sortNumber, tags, followed by any other fields
- valid JSON with 2-space indentation

#### Scenario: Export active list

- **WHEN** no draft is open and the user presses Export
- **THEN** a `songs.json` file downloads containing the active songs in `songs.json` shape with no `id` fields

#### Scenario: Export from review

- **WHEN** the review is shown and the user presses Export
- **THEN** a `songs.json` file downloads containing the draft's songs, and the review stays open

#### Scenario: Export bundled list unchanged

- **WHEN** the active list is the bundled list and the user exports it
- **THEN** the exported songs equal the bundled `songs.json` after formatting with the project's formatter
