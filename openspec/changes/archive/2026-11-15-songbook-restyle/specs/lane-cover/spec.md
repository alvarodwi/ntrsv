# Spec Delta

## MODIFIED Requirements

### Requirement: Active state

With a selection, the lane cover SHALL show the chart rating, difficulty name in its color, album code, song title, and artists, with a solid ruled band in the difficulty color marking the pick.

#### Scenario: Selection shown

- **WHEN** the selection is "Be My Star" EXPERT
- **THEN** the popup shows rating 15, "EXPERT" in violet, album `TTS`, title and artists, with a violet band

#### Scenario: Background stays opaque

- **WHEN** a selection is shown
- **THEN** the popup background stays opaque near-black, with no translucent glow or blur behind the content
