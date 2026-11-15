// @unocss-include
// Sticky-note colors for album tabs. Albums carry no color in the data, so colors cycle through
// the album list (first-appearance order from the song list): neighbors always differ and the
// spread stays even. Notes are pale palette tints, never full strength, so they can't be read as
// difficulty colors.
// shortcut: colors follow list position; reordering songs.json (instead of appending packs)
// reshuffles them. Add a color field to the album data if colors must survive reordering.

const notes = [
  { pale: 'bg-note-gold-pale', strong: 'bg-note-gold' },
  { pale: 'bg-note-coral-pale', strong: 'bg-note-coral' },
  { pale: 'bg-note-sage-pale', strong: 'bg-note-sage' },
  { pale: 'bg-note-purple-pale', strong: 'bg-note-purple' },
] as const

export const albumNoteClasses = (index: number) => notes[index % notes.length]
