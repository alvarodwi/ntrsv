import { DifficultyList } from '@/types/difficulty'
import type { Song } from '@/types/song'

const CUSTOM_SONGS_KEY = 'ntrsv-songs-json-override'

export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function generateSongId(song: any, usedIds: Set<string>): string {
  const titleSlug = slugify(String(song.title ?? ''))
  if (!titleSlug) {
    const fallback = crypto.randomUUID()
    usedIds.add(fallback)
    return fallback
  }

  let id = titleSlug
  if (usedIds.has(id)) {
    const artist = Array.isArray(song.artists) ? song.artists[0] : (song.artists ?? '')
    const artistSlug = slugify(String(artist)) || 'artist'
    id = `${titleSlug}-${artistSlug}`
    let suffix = 1

    while (usedIds.has(id)) {
      id = `${titleSlug}-${artistSlug}-${suffix}`
      suffix += 1
    }
  }

  usedIds.add(id)
  return id
}

export function normalizeSongs(raw: any[]): Song[] {
  const usedIds = new Set<string>()

  return raw.map((song: any) => {
    const id =
      typeof song.id === 'string' && song.id && !usedIds.has(song.id)
        ? song.id
        : generateSongId(song, usedIds)

    return {
      ...song,
      id,
    }
  })
}

const isStringArray = (v: unknown) => Array.isArray(v) && v.every((x) => typeof x === 'string')
const isRating = (v: unknown) => Number.isInteger(v) && (v as number) >= 1 && (v as number) <= 19

function invalidField(song: any): string | null {
  if (typeof song !== 'object' || song === null || Array.isArray(song)) return 'entry'
  if (typeof song.title !== 'string' || !song.title) return 'title'
  if (!isStringArray(song.artists) || !song.artists.length) return 'artists'
  if (
    typeof song.album !== 'object' ||
    song.album === null ||
    typeof song.album.name !== 'string' ||
    typeof song.album.code !== 'string'
  )
    return 'album'
  if (song.access !== 'free' && song.access !== 'paid') return 'access'
  if (
    typeof song.charts !== 'object' ||
    song.charts === null ||
    Object.keys(song.charts).length !== DifficultyList.length ||
    !DifficultyList.every((diff) => isRating(song.charts[diff]))
  )
    return 'charts'
  if (!Number.isInteger(song.sortNumber)) return 'sortNumber'
  if (!isStringArray(song.tags)) return 'tags'
  return null
}

// Fields unique across the list; the later entry of a clash is the one reported.
function invalidListField(song: any, seen: ListSeen): string | null {
  const slug = slugify(song.title)
  if (seen.slugs.has(slug)) return 'title'
  if (seen.sortNumbers.has(song.sortNumber)) return 'sortNumber'
  const albumName = seen.albums.get(song.album.code)
  if (albumName !== undefined && albumName !== song.album.name) return 'album'

  seen.slugs.add(slug)
  seen.sortNumbers.add(song.sortNumber)
  seen.albums.set(song.album.code, song.album.name)
  return null
}

type ListSeen = { slugs: Set<string>; sortNumbers: Set<number>; albums: Map<string, string> }

export function validateSongs(raw: unknown): asserts raw is unknown[] {
  if (!Array.isArray(raw)) throw new Error('Song list must be a JSON array.')
  const seen: ListSeen = { slugs: new Set(), sortNumbers: new Set(), albums: new Map() }
  raw.forEach((song, i) => {
    const field = invalidField(song) ?? invalidListField(song, seen)
    if (field) throw new Error(`Song ${i + 1}: invalid ${field}`)
  })
}

function loadCustomSongData(): any[] | null {
  const raw = window.localStorage.getItem(CUSTOM_SONGS_KEY)
  if (!raw) return null

  try {
    const parsed = JSON.parse(raw)
    validateSongs(parsed)
    return parsed
  } catch {
    return null
  }
}

export function hasCustomSongs(): boolean {
  return window.localStorage.getItem(CUSTOM_SONGS_KEY) !== null
}

export async function loadSongs(): Promise<{ songs: Song[]; isCustom: boolean }> {
  const override = loadCustomSongData()
  if (override) {
    return { songs: normalizeSongs(override), isCustom: true }
  }

  const res = await fetch(import.meta.env.BASE_URL + 'songs.json')
  const raw = await res.json()
  validateSongs(raw)
  return { songs: normalizeSongs(raw), isCustom: false }
}

// The browser fires `storage` only in other windows, so the window that changed it updates itself.
export function onCustomSongsChange(cb: () => void): void {
  window.addEventListener('storage', (event) => {
    if (event.key === CUSTOM_SONGS_KEY || event.key === null) cb()
  })
}

// Shape check only: field errors are left for Apply so they can be fixed in the editor.
export async function parseSongsFile(file: File): Promise<Record<string, unknown>[]> {
  if (!file.name.toLowerCase().endsWith('.json')) throw new Error('Please choose a JSON file.')

  let raw: unknown
  try {
    raw = JSON.parse(await file.text())
  } catch {
    throw new Error('File is not valid JSON.')
  }

  if (!Array.isArray(raw)) throw new Error('Song list must be a JSON array.')
  raw.forEach((song, i) => {
    if (typeof song !== 'object' || song === null || Array.isArray(song))
      throw new Error(`Song ${i + 1}: invalid entry`)
  })
  return raw
}

// The one way a custom list becomes active: validate, persist, then assign IDs.
export function setCustomSongs(raw: unknown[]): Song[] {
  validateSongs(raw)
  saveCustomSongs(raw)
  return normalizeSongs(raw)
}

const SONG_KEYS = ['title', 'artists', 'album', 'access', 'charts', 'sortNumber', 'tags']

// songs.json shape: no ids, known keys first, sorted by sortNumber. Prettier collapses arrays later.
export function toSongsJson(songs: object[]): string {
  const ordered = [...songs]
    .sort((a: any, b: any) => a.sortNumber - b.sortNumber)
    .map((song: any) => {
      const out: Record<string, unknown> = {}
      for (const key of SONG_KEYS) if (key in song) out[key] = song[key]
      for (const key of Object.keys(song)) if (key !== 'id' && !(key in out)) out[key] = song[key]
      return out
    })
  return JSON.stringify(ordered, null, 2) + '\n'
}

function saveCustomSongs(raw: any[]): void {
  window.localStorage.setItem(CUSTOM_SONGS_KEY, JSON.stringify(raw))
}

export function clearCustomSongs(): void {
  window.localStorage.removeItem(CUSTOM_SONGS_KEY)
}
