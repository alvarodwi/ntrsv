import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, expect, it } from 'vitest'
import { nextTick } from 'vue'

import { useSongDraftStore } from '@/stores/songDraftStore'
import { useSongStore } from '@/stores/songStore'
import '@/testing/app'
import { serve } from '@/testing/server'
import { songList } from '@/testing/songs'

const DRAFT = 'ntrsv-songs-draft'
const OVERRIDE = 'ntrsv-songs-json-override'

// Not in sort number order, as a list may be.
const [second, first] = songList({ title: 'Second', sortNumber: 2 }, { title: 'First' })
first.sortNumber = 1

let songs: ReturnType<typeof useSongStore>
let draft: ReturnType<typeof useSongDraftStore>

beforeEach(async () => {
  serve('/songs.json', [second, first])
  songs = useSongStore()
  draft = useSongDraftStore()
  await songs.load()
})

const titles = (list: { title?: unknown }[]) => list.map((song) => song.title)
const sortNumbers = () => draft.songs.map((song) => song.sortNumber)

it('starts as a copy of the active list, by sort number and without IDs', () => {
  expect(draft.isDrafting).toBe(false)
  draft.start()
  expect(draft.isDrafting).toBe(true)
  expect(draft.isDirty).toBe(false)
  expect(draft.origin).toBeNull()
  expect(draft.songs).toEqual([first, second])

  draft.songs[0].title = 'Edited'
  expect(draft.isDirty).toBe(true)
  expect(titles(songs.songs)).toEqual(['Second', 'First'])
})

it('starts from a file in its own order, malformed entries included', () => {
  const broken = { title: 5, note: 'kept' }
  draft.startFrom([second, broken, first], 'my-songs.json')
  expect(draft.origin).toBe('my-songs.json')
  expect(draft.songs).toEqual([second, broken, first])
  expect(titles(songs.songs)).toEqual(['Second', 'First'])
})

it('is saved on every change, apart from the override, and resumed after a reload', async () => {
  draft.startFrom([first, second], 'my-songs.json')
  draft.songs[0].title = 'Edited'
  await nextTick()
  expect(localStorage.getItem(OVERRIDE)).toBeNull()

  setActivePinia(createPinia())
  const resumed = useSongDraftStore()
  expect(resumed.isDrafting).toBe(true)
  expect(resumed.origin).toBe('my-songs.json')
  expect(titles(resumed.songs)).toEqual(['Edited', 'Second'])
})

it('ignores a stored draft without rows', () => {
  localStorage.setItem(DRAFT, '{"rows":5}')
  setActivePinia(createPinia())
  expect(useSongDraftStore().isDrafting).toBe(false)
})

it('adds a pack after the highest sort number: one free song, the rest paid', () => {
  draft.startFrom([...songList({ sortNumber: 87 }, { sortNumber: 3 }), { sortNumber: '99' }], 'f')
  draft.addRows(10)
  const added = draft.songs.slice(3)
  expect(added.map((song) => song.sortNumber)).toEqual([88, 89, 90, 91, 92, 93, 94, 95, 96, 97])
  expect(added.map((song) => song.access)).toEqual(['free', ...Array<string>(9).fill('paid')])
  expect(added[9]).toEqual({
    title: '',
    artists: [],
    album: { name: '', code: '' },
    access: 'paid',
    charts: { CASUAL: null, NORMAL: null, HARD: null, EXPERT: null },
    sortNumber: 97,
    tags: [],
  })
})

it('numbers from 1 when it is empty', () => {
  draft.startFrom([], 'empty.json')
  draft.addRows(2)
  expect(sortNumbers()).toEqual([1, 2])
})

it('deletes one row and leaves the active list alone', () => {
  draft.start()
  draft.deleteRow(draft.rows[0].key)
  expect(draft.songs).toEqual([second])
  expect(songs.songs).toHaveLength(2)
})

it('has no rows to add or delete until it is started', () => {
  draft.addRows(1)
  draft.deleteRow('any')
  expect(draft.isDrafting).toBe(false)
  expect(draft.rows).toEqual([])
})

it('names the first row that breaks a rule, and nothing once all are valid', () => {
  draft.start()
  expect(draft.check()).toBeNull()
  draft.songs[1].charts!.HARD = 20
  expect(draft.check()).toEqual({ message: 'Song 2: invalid charts', row: 1 })
  draft.songs[1].charts!.HARD = 19
  draft.songs[1].title = 'first!'
  expect(draft.check()).toEqual({ message: 'Song 2: invalid title', row: 1 })
})

it('compares with the active list by song ID', () => {
  draft.start()
  expect(draft.diff()).toEqual({ added: [], changed: [], removed: [] })

  draft.songs[0].title = 'Renamed'
  draft.songs[1].tags = ['New']
  const { added, changed, removed } = draft.diff()
  expect([titles(added), titles(changed), titles(removed)]).toEqual([
    ['Renamed'],
    ['Second'],
    ['First'],
  ])
})

it('replaces the active list when applied, keeps unknown fields, and ends', async () => {
  draft.startFrom([{ ...first, note: 'kept' } as typeof first], 'my-songs.json')
  draft.apply()
  await nextTick()
  expect(songs.songs).toEqual([{ ...first, id: 'first', note: 'kept' }])
  expect(songs.isCustom).toBe(true)
  expect(songs.sourceName).toBe('my-songs.json')
  expect(JSON.parse(localStorage.getItem(OVERRIDE)!)).toEqual([{ ...first, note: 'kept' }])
  expect(draft.isDrafting).toBe(false)
  expect(localStorage.getItem(DRAFT)).toBeNull()

  draft.start()
  draft.apply()
  expect(songs.sourceName).toBe('edited')
})

it('refuses to apply an invalid list, and stays open', () => {
  draft.start()
  draft.songs[0].artists = []
  expect(() => draft.apply()).toThrow('Song 1: invalid artists')
  expect(draft.isDrafting).toBe(true)
  expect(songs.isCustom).toBe(false)
  expect(localStorage.getItem(OVERRIDE)).toBeNull()
})

it('is gone from storage once discarded', async () => {
  draft.start()
  await nextTick()
  expect(localStorage.getItem(DRAFT)).not.toBeNull()
  draft.discard()
  await nextTick()
  expect(draft.isDrafting).toBe(false)
  expect(localStorage.getItem(DRAFT)).toBeNull()
  expect(songs.songs).toHaveLength(2)
})
