# Spec Delta

## MODIFIED Requirements

### Requirement: Lane cover loads its own song list

The lane cover SHALL load songs on open using the same source rules as the main page (custom override if stored, otherwise bundled). It SHALL reload its song list when another window applies or resets the custom song list, then show its current pick from the new list by song ID.

#### Scenario: Override uploaded after popup opened

- **WHEN** the lane cover is open and the user imports a song list on the main page and confirms Apply
- **THEN** the lane cover reloads and uses the new list without being reopened, and selections for songs in the new list display

#### Scenario: Override reset after popup opened

- **WHEN** the lane cover is open with a custom list and the user resets to the bundled list on the main page
- **THEN** the lane cover reloads and uses the bundled list

#### Scenario: Editor changes applied after popup opened

- **WHEN** the lane cover is open and the user edits a song in a draft and confirms Apply on the main page
- **THEN** the lane cover reloads and uses the applied list without being reopened
