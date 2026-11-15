---
name: NTRSV
description: Song randomizer and lane cover for the NIKKE "Tracing the Stars" rhythm minigame.
colors:
  cream: '#fdfcf9'
  charcoal: '#27262a'
  lane-black: '#0d0d0f'
  gold: '#f4cb8f'
  purple: '#b07bac'
  purple-ink: '#9b5d96'
  purple-night: '#b27eae'
  coral: '#d48275'
  coral-ink: '#c14e3c'
  diff-casual: '#9eac53'
  diff-normal: '#c78a03'
  diff-hard: '#f03055'
  diff-expert: '#cc7dfa'
  diff-ink-casual: '#6f783a'
  diff-ink-normal: '#976902'
  diff-ink-hard: '#e41139'
  diff-ink-expert: '#ab2af7'
  diff-night-hard: '#f35876'
  note-gold: '#f6d7aa'
  note-gold-pale: '#f9e8cf'
  note-coral: '#dea096'
  note-coral-pale: '#edcbc4'
  note-sage: '#aac5b2'
  note-sage-pale: '#d1dfd3'
  note-purple: '#c39bbf'
  note-purple-pale: '#dec8da'
typography:
  display:
    fontFamily: 'Archivo, ui-sans-serif, system-ui, sans-serif'
    fontSize: 'clamp(7rem, 20vw, 16rem)'
    fontWeight: 900
    lineHeight: 0.78
    letterSpacing: '-0.02em'
    fontFeature: '"tnum"'
    fontVariation: '"wdth" 70'
  headline:
    fontFamily: 'Archivo, ui-sans-serif, system-ui, sans-serif'
    fontSize: 'clamp(2rem, 4.5vw, 3.5rem)'
    fontWeight: 800
    lineHeight: 1.02
    fontVariation: '"wdth" 85'
  title:
    fontFamily: 'Archivo, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.125rem'
    fontWeight: 700
  body:
    fontFamily: 'Archivo, ui-sans-serif, system-ui, sans-serif'
    fontSize: '1rem'
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: 'Archivo, ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.8125rem'
    fontWeight: 700
    letterSpacing: '0.06em'
rounded:
  none: '0px'
spacing:
  gutter-mobile: '16px'
  gutter-desktop: '32px'
  gutter-wide: '48px'
  section: '20px'
components:
  button-randomize:
    backgroundColor: '{colors.gold}'
    textColor: '#000000'
    rounded: '{rounded.none}'
    height: '64px'
    width: '100%'
  button-outline:
    backgroundColor: '{colors.cream}'
    textColor: '{colors.charcoal}'
    rounded: '{rounded.none}'
    padding: '8px 16px'
  toggle-off:
    backgroundColor: '{colors.cream}'
    textColor: '{colors.charcoal}'
    rounded: '{rounded.none}'
    padding: '6px 12px'
  toggle-on:
    backgroundColor: '{colors.charcoal}'
    textColor: '{colors.cream}'
    rounded: '{rounded.none}'
    padding: '6px 12px'
  toggle-paid-on:
    backgroundColor: '{colors.coral}'
    textColor: '#000000'
    rounded: '{rounded.none}'
    padding: '6px 12px'
  nav-tab-randomizer-active:
    textColor: '{colors.charcoal}'
    height: '64px'
    padding: '0 20px'
  album-tab-on:
    backgroundColor: '{colors.note-gold}'
    textColor: '{colors.charcoal}'
    rounded: '{rounded.none}'
  lane-cover:
    backgroundColor: '{colors.lane-black}'
    textColor: '{colors.cream}'
---

# Design System: NTRSV

## Overview

**Creative North Star: "The Songbook"**

The randomizer is a karaoke songbook. You are handed one entry, typeset big, and the book stays open beside it. The page is cream paper (charcoal paper at night) with charcoal ink. Structure comes from ruled lines, dot leaders and a strict column grid, never from cards, pills or blurred color. One number is the headline: the chart rating, set in heavy condensed Archivo and colored by its difficulty.

Density is calm on the entry side and compact on the filter side. Filters read as ruled sections of a book's index, and albums are thumb-index tabs cut into the page edge. Color is spent like ink in a printed book: neutral by default, with each accent assigned a single job. The game's difficulty colors carry the chart data, and gold marks the one action that matters.

This world replaced a frosted-glass card dashboard. Cards in cards, pill shapes, glass blur and glow are the rejected vocabulary.

**Key Characteristics:**

- Cream and charcoal paper, charcoal and cream ink, full light/dark parity.
- 1-2px ruled lines and dot leaders instead of cards and shadows; no shadows anywhere.
- Square corners on every element.
- One giant condensed rating numeral per screen, in difficulty color.
- Gold only for Randomize and the active Randomizer tab.
- Selected toggles are inked solid, not tinted.
- Motion is limited to a short entry fade, a 1px press and the lane standby pulse.

## Colors

A paper-and-ink neutral pair with single-job accents and the game's four difficulty colors.

### Primary

- **Marigold Gold** (gold): the Randomize action, as the full-width bar on the main page and the button on the lane cover, plus the active Randomizer tab (4px gold underline over a gold wash) and text selection. Text on gold is pure black.

### Secondary

- **Dusk Mauve** (purple): config and data. The active Config tab, the rating range fill and slider accent, the input caret, the song editor's draft wash, album codes and source links. Small text uses **Mauve Ink** (purple-ink) on cream and **Mauve Night** (purple-night) on charcoal, both 4.6:1.

### Tertiary

- **Clay Coral** (coral): PAID access and errors. The PAID toggle fills coral with black text when on; errors are a 1.5px coral border over a 12% coral wash. Small PAID text on cream uses **Coral Ink** (coral-ink).

### Difficulty (game colors)

- **Casual Olive**, **Normal Amber**, **Hard Crimson**, **Expert Violet** (diff-casual, diff-normal, diff-hard, diff-expert): mirror the in-game colors. Used for fills (with black text), 4-6px bands, 12% tints behind a selected cell, and large display numerals.
- **Ink variants** (diff-ink-*): the same hues darkened for small text on cream, each at least 4.5:1.
- **Hard Night** (diff-night-hard): small HARD text on charcoal, the only game color under 4.5:1 there. Large HARD display numerals keep the game crimson in dark mode.

### Neutral

- **Songbook Cream** (cream): light paper, and ink in dark mode.
- **Charcoal Ink** (charcoal): ink in light mode, paper in dark mode. Soft ink is charcoal or cream at 75%; hairline rules at 20%; dot leaders at 20-35%; neutral hover washes at 6-9%.
- **Lane Black** (lane-black): the lane cover ground, always, in both themes.

### Album Notes

- **Note Gold**, **Note Coral**, **Note Sage**, **Note Purple** (note-*): sticky-note paper for the album tabs, and nothing else. Each is a palette hue mixed into cream; the `-pale` variant is the unselected note, the full note is the selected one. They stay light paper in both themes, always with charcoal text. Colors cycle gold, coral, sage, purple through the album list, so neighbors never match. They are tints, never full strength, so they can't be read as difficulty colors or as Randomize.

### Named Rules

**The One Job Rule.** Each accent has one job. Gold means randomize, purple means config and data, coral means paid or error. Do not borrow an accent for decoration. The album notes are the one exception: pale tints with no meaning beyond telling tabs apart.

**The Recognizable Chart Rule.** Difficulty colors appear only on chart data and must stay recognizable as the game's colors. Fills, bands and display numerals use the game hex; small text switches to the same-hue ink or night variant, never to a different hue.

## Typography

**Display Font:** Archivo variable (weights 100-900, width 62-125), with ui-sans-serif and system-ui fallback.
**Body Font:** Archivo.

**Character:** One family doing everything through its width axis. Heavy condensed numerals (width 70%) carry the headline weight; slightly condensed extra-bold titles (width 85%) carry the song name; normal-width Archivo carries reading text.

### Hierarchy

- **Display** (900, clamp(7rem, 20vw, 16rem), 0.78, width 70%, tabular): the chart rating, once per screen. The lane cover uses the same face at 4.5rem.
- **Headline** (800, clamp(2rem, 4.5vw, 3.5rem), 1.02, width 85%, balanced): the song title. Condensed 900 headings at 3rem serve section titles such as Song Database and the empty state.
- **Title** (700, 1.125rem): panel headings in Config.
- **Body** (400, 1rem): descriptions and leader rows, capped near 40ch for prose.
- **Label** (700, 0.8125rem, 0.04-0.06em tracking, uppercase): filter section heads, difficulty names, the Randomize button. Condensed tabular figures for rating readouts.

### Named Rules

**The One Headline Rule.** The rating numeral is the only display-size element on a screen. Everything else steps down.

**The Tabular Figure Rule.** Every rating, range, count and version uses tabular figures so numbers sit on a fixed grid.

## Layout

Desktop: a 64px ruled top bar (2px charcoal bottom rule) in three columns: wordmark left, Randomizer/Config tabs centered and full bar height, Use Lane Cover and the theme toggle right. Below it, a two-column grid: the entry column (flexible) and the filter column (22-34rem) divided by a 1px ink rule. The entry anchors low in its column with the gold Randomize bar closing it. A 2.75rem album index strip runs down the far right page edge, sticky.

Mobile: compact header (wordmark, tagline, theme toggle), then entry, then filters in DOM order, then a sticky bottom Randomize on paper with a 2px top rule and safe-area padding. Album tabs become a horizontal scrolling row sitting on a 2px rule. Config and the lane cover are desktop only.

Gutters are 16px on mobile, 32px from md, 48px from lg. Filter sections are separated by 1px hairline rules with 20px vertical padding. Breakpoints follow UnoCSS defaults (sm 640px, md 768px, lg 1024px).

The lane cover is a 640x160 popup: content anchored to the bottom, 12px padding.

## Elevation & Depth

Flat. There are no shadows anywhere in the build, and no blur or glow. Hierarchy comes from rule weight (2px ink rules for major divisions, 1-1.5px for controls, 1px at 20% for hairlines), solid ink fills for selection and size contrast in type.

### Named Rules

**The Ruled Page Rule.** If something needs separating, rule it. Never wrap it in a card, raise it with a shadow or float it on blur.

## Shapes

Square corners on every element, including the range thumb (14px square, 1.5px ink border). Borders are the form language: 2px ink rules frame the entry and the chart row, 1.5px borders outline buttons and the difficulty segmented control, 1px borders outline toggles. Dot leaders (2px dotted bottom border) join a label to its value. Bands of 4px (selected chart cell) and 6px (lane cover) mark the chosen difficulty.

## Components

### Buttons

- **Shape:** square (0px).
- **Randomize (primary):** full-width gold bar, 56px tall on mobile and 64px on desktop, 2px ink border, black uppercase condensed label with a shuffle icon. Hover drops gold to 85%. On the lane cover it is a compact borderless gold button.
- **Outline (secondary):** transparent with a 1.5px ink border and semibold 14px label; hover adds a 6% ink wash. Used for Use Lane Cover, theme toggle and the song table toolbar (Import, Export, Edit, Reset, Add rows, Discard).
- **Inked (commit):** charcoal fill with cream text (inverted in dark), 1.5px border. Apply in the song editor, where gold would read as Randomize.
- **Text action:** Reset filters is an underlined soft-ink link-style button.
- **Focus:** 2px ink outline offset 2px (cream outline in dark and on the lane cover).
- **Press:** 1px downward translate over 150ms ease-out.

### Toggles

- **Off:** 1px hairline border, ink text, 6% wash on hover.
- **On:** inked solid, charcoal fill with cream text (cream fill with charcoal text in dark).
- **PAID on:** coral fill, black text. FREE is permanently on and not interactive.
- **Difficulty control:** a 4-cell segmented row in a 1.5px ink frame; a selected cell fills with its game color and black text, an unselected cell washes 15% of its color on hover.

### Navigation

Top-bar tabs are full bar height with a 4px bottom border. Active Randomizer: gold border over a 30% gold wash (12% in dark). Active Config: purple border over a 25% purple wash. Inactive tabs are soft ink and wash their own accent at 15% on hover.

### Inputs

- **Range:** 2px ink track at 25%, purple progress fill, 14px square thumb.
- **Cell input:** plain text, number or select on a ruled cell: 1px hairline border, transparent fill, 14px text, ink border at 50% on hover, ink focus outline. Interim style, due a refinement pass.
- **File import:** an outline button wrapping a visually hidden file input, with the outline shown on focus-within so it stays keyboard reachable.
- **Error:** 1.5px coral border, 12% coral wash, ink text, role alert.

### Songbook Entry (signature)

A 2px ink rule tops the entry. Under it: the rating numeral in difficulty color with the difficulty name beside it in condensed 800, then the title, then two dot-leader rows (artists to album code in Mauve Ink; album name to access in soft ink). It closes with all four charts on one ruled baseline row (2px ink rules top and bottom, 1px hairline dividers); the picked cell gets its 12% tint, ink text color and a 4px band along the bottom. New picks enter with a 350ms ease-out fade and 6px rise.

### Album Thumb Index (signature)

Album codes as index tabs. Desktop: a vertical strip on the page edge, labels set vertically, each tab at least 64px tall. Mobile: a horizontal row of tabs standing on a 2px ink rule. Each tab is a sticky note in pale palette paper (see Album Notes), cycling gold, coral, sage, purple. A selected tab deepens to its full note color with a 1.5px ink border (cream in dark mode); on desktop it slides flush to the page edge, on mobile it lifts 2px. Unavailable albums drop to 40% opacity.

### Song Table

Config's one surface, desktop only. A sticky toolbar on a 2px ink rule sits over a full-width ruled grid: a 2px ink rule under uppercase label headers, 1px hairline rows, tabular figures, chart headers in difficulty ink colors, album codes in Mauve Ink, PAID in Coral Ink.

- **Viewing:** song count and source joined by a dot leader; outline buttons right.
- **Drafting:** the toolbar takes a 15% purple wash (20% in dark) layered over the paper so it stays opaque while sticky. Cells become cell inputs, access becomes the FREE/PAID toggle, and Apply is the inked button.
- **Invalid row:** 12% coral wash, with the coral alert above the table naming the row.
- **Review:** a native modal dialog on paper with a 2px ink frame and a lane-black backdrop at 45%. Added, changed and removed lists sit in three ruled columns, then the JSON in a hairline-framed scroll box.

### Lane Cover

Always opaque lane black regardless of theme. Active: a 6px difficulty band, then the entry in miniature (4.5rem condensed rating in the game color, difficulty and album code, title, artists) with the gold Randomize at right. Standby: "Standing By" in condensed 900 over a 2px cream rule at 25%, pulsing opacity 0.6-1 over 4s.

## Do's and Don'ts

### Do:

- **Do** separate content with ruled lines: 2px ink for major divisions, 1px at 20% for hairlines.
- **Do** keep every corner square (0px).
- **Do** use dot leaders to join a label to its value.
- **Do** reserve gold for Randomize and the active Randomizer tab.
- **Do** ink selected toggles solid: charcoal fill with cream text, inverted in dark.
- **Do** use the diff-ink variants for small difficulty text on cream and diff-night-hard for small HARD text on charcoal.
- **Do** keep the lane cover opaque lane black (#0d0d0f) in both themes.
- **Do** use tabular figures for every number.
- **Do** keep motion to the entry fade, the 1px press and the lane standby pulse, and honor prefers-reduced-motion.

### Don't:

- **Don't** use cards, shadows, blur or glow.
- **Don't** use pill or rounded shapes.
- **Don't** put gold, purple or coral on anything outside their one job.
- **Don't** put difficulty colors on anything but chart data, or shift them away from the game's hues.
- **Don't** set a second display-size element beside the rating numeral.
- **Don't** make the lane cover translucent or theme it light.
