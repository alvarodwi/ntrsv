# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

NIKKE players who play the "Tracing the Stars" rhythm minigame and want a random chart to play.

- **PC players** run the game and NTRSV side by side. They randomize, then play the chart. Many pin the lane cover popup always-on-top over the game's note lanes.
- **Mobile players** use the randomizer on a phone next to the game on another device. Mobile gets the Randomizer only; Config and the lane cover are desktop features.
- **The maintainer** (and any player whose list lags a new pack) edits the song list in the Config table. They try it in the randomizer, then export `songs.json` to commit or share.

## Product Purpose

NTRSV (`[n]ikke [t]racing the stars [r]andom [s]elector [v]`) picks a random chart (a song plus one difficulty) from the charts that pass the user's filters: difficulty, rating range (1–19), album, tag and access. Success is a quick, trustworthy pick the player can act on without leaving their play session.

## Positioning

- The game has no random select. NTRSV fills that gap with chart-level picks, not just song picks.
- The lane cover popup shows the current pick and doubles as a fade-in (sudden) lane cover, which the game also lacks. It stays in sync with the main page over a same-origin BroadcastChannel.
- The song list is self-service: users can edit it in a table or import a `songs.json`, review the changes, apply them as their own override, and export the result. They don't have to wait for the bundled list to catch up with new in-game packs.

Inspired by djmax-random-selector-v (DMRSV), which the name echoes.

## Operating Context

- Used during a play session, glanced at between songs. The pick must read at a glance.
- Desktop: main window plus the `#/lane` popup (640x160), placed over the upper part of the lanes by the user's OS or an external always-on-top tool. The popup is always opaque and dark regardless of the main page theme.
- Mobile: single-column Randomizer, no tab switcher.
- Static SPA, hash routing, no backend, deployed on Netlify from `main`. State lives in local storage (theme, filters, custom song list, unsaved song list draft).

## Capabilities and Constraints

- Existing stack: Vue 3, Pinia, UnoCSS, Vite. Behavior specs in `openspec/specs/` are the source of truth; behavior changes go through OpenSpec.
- Song IDs derive from title slugs; renaming a title changes its ID.
- Bundled list: 87 songs as of 2026-11-15, in `public/songs.json`.
- Light and dark themes on the main page; theme follows OS on first visit, then the saved choice.

## Brand Commitments

- Unofficial fan tool, not affiliated with Shift Up or NIKKE. Do not use official logos or character art, or anything implying endorsement.
- The name NTRSV and its acronym framing stay.
- Voice is casual and lowercase-friendly, like the README. UI copy stays plain and short.
- Difficulty colors (CASUAL, NORMAL, HARD, EXPERT) mirror the in-game colors and must stay recognizable.

## Evidence on Hand

- Song data: `public/songs.json`.
- Favicons and app icons in `public/`. No `og-image.png` exists yet, though `index.html` references one.
- No testimonials, usage numbers or press. Do not fabricate them.

## Product Principles

1. The pick comes first. Everything else serves getting to a readable result fast.
2. Stay out of the game's way. The lane cover must block lanes cleanly and never distract.
3. Self-service over waiting. Users can fix stale data themselves.
4. Honest fan tool. No implied official status, no invented claims.
