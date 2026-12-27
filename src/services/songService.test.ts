import { describe, expect, it } from 'vitest'

import {
  clearCustomSongs,
  loadSongs,
  normalizeSongs,
  parseSongsFile,
  setCustomSongs,
  toSongsJson,
  validateSongs,
} from '@/services/songService'
import '@/testing/app'
import { asked, serve } from '@/testing/server'
import { songList } from '@/testing/songs'

const OVERRIDE = 'ntrsv-songs-json-override'
const ids = (songs: { id: string }[]) => songs.map((song) => song.id)

describe('IDs', () => {
  it('are the slugified titles', () => {
    const songs = songList({ title: 'Be My Star' }, { title: '  Ça va?! (Remix) ' })
    expect(ids(normalizeSongs(songs))).toEqual(['be-my-star', 'ca-va-remix'])
  })

  it('are kept from the data when they are strings', () => {
    const songs = songList({ id: 'mine' }, { id: 7, title: 'Number' }, { id: '', title: 'Empty' })
    expect(ids(normalizeSongs(songs))).toEqual(['mine', 'number', 'empty'])
  })

  it('add the first artist, then a number, when the slug is taken by an explicit id', () => {
    const star = { title: 'Be My Star', artists: ['T.T. Star', 'Someone Else'] }
    const songs = songList(
      { id: 'be-my-star', title: 'Other' },
      { id: 'be-my-star-t-t-star', title: 'Another' },
      star,
    )
    expect(ids(normalizeSongs([songs[0], songs[2]]))).toEqual(['be-my-star', 'be-my-star-t-t-star'])
    expect(ids(normalizeSongs(songs))[2]).toBe('be-my-star-t-t-star-1')
  })

  it('are not kept a second time', () => {
    const songs = songList({ id: 'same', title: 'One' }, { id: 'same', title: 'Two' })
    expect(ids(normalizeSongs(songs))).toEqual(['same', 'two'])
  })

  it('are still given to a title without letters or digits', () => {
    const [first, second] = ids(normalizeSongs(songList({ title: '???' }, { title: '!!!' })))
    expect(first).toBeTruthy()
    expect(second).toBeTruthy()
    expect(first).not.toBe(second)
  })
})

describe('validation', () => {
  const charts = { CASUAL: 1, NORMAL: 5, HARD: 12, EXPERT: 19 }

  it('accepts a valid list, whatever other fields it has', () => {
    expect(() => validateSongs(songList({ charts }, { id: 7 }))).not.toThrow()
    expect(() => validateSongs([{ ...songList({})[0], bpm: 'fast' }])).not.toThrow()
  })

  it('accepts the bundled list', () => {
    const files = import.meta.glob('/public/songs.json', { eager: true, import: 'default' })
    const bundled = files['/public/songs.json']
    expect(bundled).not.toHaveLength(0)
    expect(() => validateSongs(bundled)).not.toThrow()
  })

  it.each([
    ['title', { title: '' }],
    ['title', { title: 5 }],
    ['artists', { artists: [] }],
    ['artists', { artists: [1] }],
    ['artists', { artists: 'T.T. Star' }],
    ['album', { album: null }],
    ['album', { album: { name: 'No code' } }],
    ['access', { access: 'premium' }],
    ['charts', { charts: { ...charts, MASTER: 19 } }],
    ['charts', { charts: { ...charts, HARD: '12' } }],
    ['charts', { charts: { CASUAL: 1, NORMAL: 5, HARD: 12 } }],
    ['charts', { charts: { ...charts, HARD: 20 } }],
    ['charts', { charts: { ...charts, HARD: 0 } }],
    ['charts', { charts: { ...charts, HARD: 12.5 } }],
    ['sortNumber', { sortNumber: 1.5 }],
    ['tags', { tags: undefined }],
    ['tags', { tags: [1] }],
  ])('names the entry and its invalid %s: %j', (field, broken) => {
    const [first, second] = songList({}, {})
    expect(() => validateSongs([first, { ...second, ...broken }])).toThrow(
      `Song 2: invalid ${field}`,
    )
  })

  it('refuses entries that are not objects, and lists that are not arrays', () => {
    expect(() => validateSongs(['Be My Star'])).toThrow('Song 1: invalid entry')
    expect(() => validateSongs({})).toThrow('Song list must be a JSON array.')
  })

  it.each([
    ['title', { title: 'Be My Star' }, { title: 'be my star!' }],
    ['sortNumber', { sortNumber: 3 }, { sortNumber: 3 }],
    [
      'album',
      { album: { code: 'TTS', name: 'TRACING THE STARS' } },
      { album: { code: 'TTS', name: 'TTS' } },
    ],
  ])('names the later of two songs whose %s clash', (field, one, other) => {
    const songs = songList({ sortNumber: 10 }, one, { sortNumber: 11 }, other)
    expect(() => validateSongs(songs)).toThrow(`Song 4: invalid ${field}`)
  })
})

describe('loading', () => {
  it('uses the bundled list when nothing is stored', async () => {
    serve('/songs.json', songList({ title: 'Bundled' }))
    const { songs, isCustom } = await loadSongs()
    expect(ids(songs)).toEqual(['bundled'])
    expect(isCustom).toBe(false)
  })

  it('refuses a bundled list that is not valid', async () => {
    serve('/songs.json', songList({ title: '' }))
    await expect(loadSongs()).rejects.toThrow('Song 1: invalid title')
  })

  it('uses a valid override instead, without fetching, until it is cleared', async () => {
    expect(ids(setCustomSongs(songList({ title: 'Mine' })))).toEqual(['mine'])
    const { songs, isCustom } = await loadSongs()
    expect(ids(songs)).toEqual(['mine'])
    expect(isCustom).toBe(true)
    expect(asked('/songs.json')).toBe(0)

    clearCustomSongs()
    expect(localStorage.getItem(OVERRIDE)).toBeNull()
    expect((await loadSongs()).isCustom).toBe(false)
  })

  it.each([
    ['not JSON', '[{'],
    ['not an array', '{}'],
    ['a list with an invalid entry', JSON.stringify(songList({}, { title: '' }))],
  ])('falls back to the bundled list when the override is %s', async (_, stored) => {
    localStorage.setItem(OVERRIDE, stored)
    const { songs, isCustom } = await loadSongs()
    expect(songs).toHaveLength(3)
    expect(isCustom).toBe(false)
  })

  it('never stores an invalid override', () => {
    expect(() => setCustomSongs(songList({ artists: [] }))).toThrow('Song 1: invalid artists')
    expect(localStorage.getItem(OVERRIDE)).toBeNull()
  })
})

describe('reading a file', () => {
  const file = (body: string, name = 'songs.json') => new File([body], name)

  it('keeps entries whose fields are invalid, to be fixed in the editor', async () => {
    const songs = [{ title: '' }, { extra: true }]
    expect(await parseSongsFile(file(JSON.stringify(songs), 'PACK.JSON'))).toEqual(songs)
  })

  it.each([
    ['another type of file', file('[]', 'songs.txt'), 'Please choose a JSON file.'],
    ['broken JSON', file('[{'), 'File is not valid JSON.'],
    ['no array', file('{}'), 'Song list must be a JSON array.'],
    ['an entry that is no object', file('[{}, 5]'), 'Song 2: invalid entry'],
  ])('refuses %s', async (_, given, message) => {
    await expect(parseSongsFile(given)).rejects.toThrow(message)
  })
})

it('exports by sort number, without IDs, known fields first and other fields kept', () => {
  const [late, early] = songList({ sortNumber: 2 }, { sortNumber: 1 })
  const json = toSongsJson([{ bpm: 120, id: 'late', ...late } as typeof late, early])
  expect(json.endsWith(']\n')).toBe(true)

  const exported = JSON.parse(json) as Record<string, unknown>[]
  expect(exported).toEqual([early, { ...late, bpm: 120 }])
  const known = ['title', 'artists', 'album', 'access', 'charts', 'sortNumber', 'tags']
  expect(Object.keys(exported[1])).toEqual([...known, 'bpm'])
})
