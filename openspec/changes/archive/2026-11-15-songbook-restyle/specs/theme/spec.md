# Spec Delta

## MODIFIED Requirements

### Requirement: Toggle theme

The main page SHALL show a theme toggle button in its header (sun icon in light, moon icon in dark) that toggles the theme and saves the new value. The button SHALL have an accessible name.

#### Scenario: Toggle to dark

- **WHEN** the theme is light and the user presses the toggle
- **THEN** the page switches to dark, the icon becomes a moon, and `dark` is saved

#### Scenario: Toggle location

- **WHEN** the main page is shown at any width
- **THEN** the theme toggle is part of the header, not a floating button over the content
