# app-shell Specification

## Purpose

The frame of the main page around the Randomizer and Config tabs: the header, tab switcher, footer, how the layout changes on narrow screens, and the metadata used when the site is installed as an app.

## Requirements

### Requirement: Desktop header

At `md` width and above, the main page header SHALL show the "Use Lane Cover" control above a tab switcher with Randomizer and Config tabs. The Randomizer tab SHALL be active on load. The active tab SHALL be highlighted, Randomizer in gold and Config in purple, in both light and dark themes.

#### Scenario: Switch to Config in dark mode

- **WHEN** the theme is dark and the user selects the Config tab
- **THEN** the Config tab shows the Config panel and its tab button has a purple background

#### Scenario: Initial tab

- **WHEN** the main page loads at desktop width
- **THEN** the Randomizer tab is active and highlighted in gold

### Requirement: Mobile layout

Below the `md` breakpoint, the main page SHALL show only the Randomizer tab. It SHALL NOT show the tab switcher or the "Use Lane Cover" control. Instead it SHALL show a header with "NTRSV" and "Nikke Tracing the Stars Random Selector" followed by the app version. This is intended: the Config tab and lane cover are desktop features.

#### Scenario: Narrow viewport

- **WHEN** the viewport is below the `md` breakpoint
- **THEN** the Randomizer panel is shown, and no tab switcher, Config panel or "Use Lane Cover" control is shown

### Requirement: Version display

The main page SHALL show the app version, as declared in the package manifest at build time, in the footer at every width and in the mobile header below `md`. Both places SHALL show the same version.

#### Scenario: Mobile header version

- **WHEN** the package version is 1.3.0 and the viewport is below `md`
- **THEN** the mobile header and the footer both show `v1.3.0`

### Requirement: Installed app metadata

The web app manifest SHALL name the app "NIKKE Tracing the Stars Random Selector" with short name "NTRSV". Its icon URLs SHALL resolve relative to the manifest's own location.

#### Scenario: Install to home screen

- **WHEN** a user installs the site as an app
- **THEN** the installed app is labelled "NTRSV" and uses the bundled app icons

#### Scenario: Served under a sub-path

- **WHEN** the app is built and served under a base path other than `/`
- **THEN** the manifest icons still load from under that base path
