import type { RawSong } from '@/types/song'

/** Invented entries of songs.json: valid free songs, numbered in order, unless they say otherwise. */
export const songList = (...given: Partial<RawSong>[]): RawSong[] =>
  given.map((song, i) => ({
    title: `Song ${i + 1}`,
    artists: ['Test Artist'],
    album: { name: 'Album One', code: 'ONE' },
    access: 'free',
    charts: { CASUAL: 2, NORMAL: 6, HARD: 10, EXPERT: 14 },
    sortNumber: i + 1,
    tags: [],
    ...song,
  }))
