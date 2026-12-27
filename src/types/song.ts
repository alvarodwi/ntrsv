import type { Album } from '@/types/album'
import type { Difficulty } from '@/types/difficulty'

export interface Song {
  id: string
  title: string
  artists: string[]
  album: Album
  access: 'free' | 'paid'
  charts: Record<Difficulty, number>
  sortNumber: number
  tags: string[]
}

/** A validated songs.json entry. IDs are assigned later, so one in the data is not checked. */
export type RawSong = Omit<Song, 'id'> & { id?: unknown }

/** An entry that may still be invalid. Extra keys are not typed, but must be kept. */
export type DraftSong = {
  id?: unknown
  title?: unknown
  artists?: unknown
  album?: { name?: unknown; code?: unknown } | null
  access?: unknown
  charts?: Partial<Record<Difficulty, unknown>> | null
  sortNumber?: unknown
  tags?: unknown
}
