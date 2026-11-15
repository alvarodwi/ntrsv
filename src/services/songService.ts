import { DifficultyList } from '@/types/difficulty'
import type { Song } from '@/types/song'

const CUSTOM_SONGS_KEY = 'ntrsv-songs-json-override'

function slugify(value: string): string {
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

function normalizeSongs(raw: any): Song[] {
  const usedIds = new Set<string>()

  if (!Array.isArray(raw)) {
    throw new Error('Song data must be an array.')
  }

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

function invalidField(song: any): string | null {
  if (typeof song !== 'object' || song === null) return 'entry'
  if (typeof song.title !== 'string' || !song.title) return 'title'
  if (!isStringArray(song.artists)) return 'artists'
  if (
    typeof song.album !== 'object' ||
    song.album === null ||
    typeof song.album.name !== 'string' ||
    typeof song.album.code !== 'string'
  )
    return 'album'
  if (
    typeof song.charts !== 'object' ||
    song.charts === null ||
    !Object.entries(song.charts).every(
      ([diff, rating]) =>
        (DifficultyList as readonly string[]).includes(diff) && typeof rating === 'number',
    )
  )
    return 'charts'
  if (!isStringArray(song.tags)) return 'tags'
  return null
}

function validateSongs(raw: unknown[]): void {
  raw.forEach((song, i) => {
    const field = invalidField(song)
    if (field) throw new Error(`Song ${i + 1}: invalid ${field}`)
  })
}

function loadCustomSongData(): any[] | null {
  if (typeof window === 'undefined') return null

  const raw = window.localStorage.getItem(CUSTOM_SONGS_KEY)
  if (!raw) return null

  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return null
    validateSongs(parsed)
    return parsed
  } catch {
    return null
  }
}

export function hasCustomSongs(): boolean {
  return typeof window !== 'undefined' && window.localStorage.getItem(CUSTOM_SONGS_KEY) !== null
}

export async function loadSongs(): Promise<{ songs: Song[]; isCustom: boolean }> {
  const override = loadCustomSongData()
  if (override) {
    return { songs: normalizeSongs(override), isCustom: true }
  }

  const res = await fetch(import.meta.env.BASE_URL + 'songs.json')
  const raw = await res.json()
  return { songs: normalizeSongs(raw), isCustom: false }
}

// The browser fires `storage` only in other windows, so the window that changed it updates itself.
export function onCustomSongsChange(cb: () => void): void {
  window.addEventListener('storage', (event) => {
    if (event.key === CUSTOM_SONGS_KEY || event.key === null) cb()
  })
}

export async function loadSongsFromFile(file: File): Promise<Song[]> {
  const text = await file.text()
  const raw = JSON.parse(text)

  if (!Array.isArray(raw)) {
    throw new Error('Uploaded JSON must be an array of songs.')
  }

  validateSongs(raw)
  saveCustomSongs(raw)
  return normalizeSongs(raw)
}

export function saveCustomSongs(raw: any[]): void {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(CUSTOM_SONGS_KEY, JSON.stringify(raw))
}

export function clearCustomSongs(): void {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(CUSTOM_SONGS_KEY)
}
