# theme Specification

## Purpose

Lets the user switch the main page between light and dark appearance and remembers that choice across visits.

## Requirements

### Requirement: Initial theme

On load, the system SHALL apply the theme saved in local storage under `theme`. With nothing saved, it SHALL follow the OS `prefers-color-scheme` setting and save the result.

#### Scenario: Saved preference

- **WHEN** `theme` is `dark` in local storage
- **THEN** the page loads in dark mode

#### Scenario: No saved preference

- **WHEN** nothing is saved and the OS prefers dark
- **THEN** the page loads in dark mode and `dark` is saved

### Requirement: Toggle theme

The main page SHALL show a theme toggle button in its header (sun icon in light, moon icon in dark) that toggles the theme and saves the new value. The button SHALL have an accessible name.

#### Scenario: Toggle to dark

- **WHEN** the theme is light and the user presses the toggle
- **THEN** the page switches to dark, the icon becomes a moon, and `dark` is saved

#### Scenario: Toggle location

- **WHEN** the main page is shown at any width
- **THEN** the theme toggle is part of the header, not a floating button over the content

### Requirement: Lane cover ignores theme

The lane cover SHALL always render in its dark style and SHALL NOT show a theme toggle.

#### Scenario: Light theme saved

- **WHEN** the saved theme is light and the lane cover opens
- **THEN** the lane cover still renders dark
