# Design

## Context

See proposal.md for the motivation. `normalizeSongs()` assigns IDs when a list loads, when a draft opens and when a draft is compared with the active list. Validation already requires unique title slugs, so the slug alone identifies a song in any valid list.

IDs are never stored on their own: a pick lives only in memory, and exports have no `id`.

## Goals / Non-Goals

**Goals:**

- The same title gives the same ID on every load and in every window.
- No bundled song's ID changes.

**Non-Goals:**

- Keeping a song's ID when its title changes. The rename warning stays as it is.
- Telling apart titles that differ only in non-Latin characters next to Latin ones, such as `星 A` and `月 A`. They still clash as duplicates.

## Decisions

**Ignore explicit IDs.** Keeping them would mean carrying them through the draft, the review and the export, and deciding what a rename does to them. Nothing uses them: the bundled list and exports have none, and `CONTRIBUTING.md` says not to add any.

**The fallback lives in `slugify()`.** When the slug is empty, it returns the title trimmed, lowercased and NFKC-normalized. Validation, ID assignment and the rename warning all call `slugify()`, so they agree without further changes. The fallback can't equal a normal slug, as it never holds a Latin letter or digit. Alternative: keep every Unicode letter in slugs. That would change the IDs of titles that mix scripts.

**Blank titles fail validation.** They are the only titles left without an ID, and a row without a visible title is a mistake.

**Drafts may still have empty or duplicate IDs.** A draft can be invalid while it is edited, and the change count compares it anyway. The count may be off until the titles are valid. The review opens only after validation, so it is always right.

## Risks / Trade-offs

- [A stored list with a blank title falls back to the bundled list] → Accepted. Validation already treats other invalid lists this way, and the stored data is not deleted.
- [A window still running the old version gives other IDs to affected songs] → Reloading it fixes that. It already ignores picks it doesn't know.
