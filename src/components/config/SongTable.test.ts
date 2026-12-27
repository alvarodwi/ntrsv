import type { VueWrapper } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { button, named, openApp, picked, press, reload, says, text } from '@/testing/app'
import { asked, serve, settle } from '@/testing/server'
import { songList } from '@/testing/songs'
import { otherWindow, pick } from '@/testing/windows'
import type { DraftSong } from '@/types/song'

const DRAFT = 'ntrsv-songs-draft'
const OVERRIDE = 'ntrsv-songs-json-override'

const one = { name: 'Album One', code: 'ONE' }
const two = { name: 'Album Two', code: 'TWO' }
const bundled = songList(
  { title: 'Late', sortNumber: 3, album: two, access: 'paid', tags: ['Vocal', 'Event'] },
  { title: 'Early', sortNumber: 1, album: one, artists: ['NieN', 'AmaLee'] },
  { title: 'Middle', sortNumber: 2, album: one, tags: ['Battle'] },
)

let app: VueWrapper

beforeEach(async () => {
  serve('/songs.json', bundled)
  app = await openApp('/')
  await openConfig()
})

async function openConfig() {
  await press(app, 'Config')
  await says(app, '3 songs')
}

const table = () => app.findAll('tbody tr')
const cells = (row: number) => table()[row].findAll('td').map(text)
const input = (name: string) => named<HTMLInputElement>(app, 'input', name)
const value = (name: string) => input(name).element.value
const column = (field: string) => table().map((_, i) => value(`Song ${i + 1} ${field}`))
const album = (row: number) => named<HTMLSelectElement>(app, 'select', `Song ${row} album`)
const notice = () => text(app.get('[role=alert]'))
const has = (name: string) =>
  app.findAll('button').some((b) => (b.attributes('aria-label') ?? text(b)) === name)
const isDrafting = () => has('Discard')
const renameWarning = "Renaming changes this song's ID."

/** Types into a field and leaves it. */
async function enter(name: string, typed: string | number) {
  await input(name).setValue(typed)
  await input(name).trigger('change')
}

async function choose(file?: File) {
  const picker = app.get<HTMLInputElement>('input[type=file]')
  Object.defineProperty(picker.element, 'files', { value: file ? [file] : [], configurable: true })
  await picker.trigger('change')
  await settle()
}
const importSongs = (songs: unknown, name = 'my-songs.json') =>
  choose(new File([JSON.stringify(songs)], name))

const stored = () => JSON.parse(localStorage.getItem(OVERRIDE)!) as DraftSong[]
const review = () => app.get<HTMLDialogElement>('dialog')
const reviewed = () => review().findAll('section').map(text)

/** Applies the draft and confirms the review. */
async function applyAll() {
  await press(app, 'Apply')
  await press(review(), 'Apply')
}

// happy-dom has no confirm or prompt to spy on.
function answer(yes: boolean) {
  const asking = vi.fn(() => yes)
  vi.stubGlobal('confirm', asking)
  return asking
}

/** Keeps what the app downloads instead of saving it. */
function downloads() {
  const files: { name: string; body: Blob }[] = []
  let body: Blob
  vi.spyOn(URL, 'createObjectURL').mockImplementation((blob) => {
    body = blob as Blob
    return 'blob:songs'
  })
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    files.push({ name: this.download, body })
  })
  return files
}

describe('viewing', () => {
  it('lists the active songs by sort number, with nothing to edit', () => {
    expect(app.findAll('thead th').map(text)).toEqual(
      ['#', 'Title', 'Artists', 'Album', 'Access']
        .concat(['CASUAL', 'NORMAL', 'HARD', 'EXPERT'])
        .concat('Tags'),
    )
    expect(table().map((_, i) => cells(i))).toEqual([
      ['1', 'Early', 'NieN, AmaLee', 'ONE', 'free', '2', '6', '10', '14', ''],
      ['2', 'Middle', 'Test Artist', 'ONE', 'free', '2', '6', '10', '14', 'Battle'],
      ['3', 'Late', 'Test Artist', 'TWO', 'paid', '2', '6', '10', '14', 'Vocal, Event'],
    ])
    expect(app.find('tbody input, tbody select, tbody button').exists()).toBe(false)
  })

  it('shows the source, and no Reset for the bundled list', () => {
    expect(text(app)).toContain('default : /songs.json')
    expect(named(app, 'a', '/songs.json').attributes('href')).toBe('/songs.json')
    for (const name of ['Export', 'Edit']) button(app, name)
    expect(button(app, 'Reset').element.disabled).toBe(true)
  })

  it('exports the active list as songs.json', async () => {
    const files = downloads()
    await press(app, 'Export')
    expect(files.map((file) => file.name)).toEqual(['songs.json'])
    const [late, early, middle] = bundled
    expect(await files[0].body.text()).toBe(JSON.stringify([early, middle, late], null, 2) + '\n')
  })
})

describe('resetting', () => {
  beforeEach(async () => {
    localStorage.setItem(OVERRIDE, JSON.stringify(songList({ title: 'Mine' })))
    app = await reload(app)
    await press(app, 'Config')
    await says(app, '1 songs')
  })

  it('goes back to the bundled list once confirmed', async () => {
    expect(text(app)).toContain('custom : override.json')
    const asking = answer(true)
    await press(app, 'Reset')
    await says(app, 'default : /songs.json')
    expect(asking).toHaveBeenCalledOnce()
    expect(localStorage.getItem(OVERRIDE)).toBeNull()
    expect(table()).toHaveLength(3)
  })

  it('changes nothing when cancelled', async () => {
    answer(false)
    await press(app, 'Reset')
    await settle()
    expect(text(app)).toContain('custom : override.json')
    expect(stored()).toHaveLength(1)
  })

  it('is not offered while drafting', async () => {
    await press(app, 'Edit')
    expect(has('Reset')).toBe(false)
  })
})

describe('editing', () => {
  beforeEach(() => press(app, 'Edit'))

  it('opens every song for editing, with the controls of a draft', () => {
    expect(column('title')).toEqual(['Early', 'Middle', 'Late'])
    expect(text(app)).toContain('Draft')
    expect(text(app)).toContain('no changes')
    for (const name of ['Add rows', 'Discard', 'Apply']) button(app, name)
    for (const name of ['Edit', 'Export', 'Reset']) expect(has(name)).toBe(false)
  })

  it('saves every field', async () => {
    await enter('Song 1 sort number', 9)
    await enter('Song 1 title', 'New Title')
    await enter('Song 1 artists, comma separated', ' NieN, AmaLee,, ')
    await album(1).setValue('TWO')
    await press(app, 'Song 1 access: free, toggle')
    for (const [i, name] of ['CASUAL', 'NORMAL', 'HARD', 'EXPERT'].entries())
      await enter(`Song 1 ${name} rating`, i + 16)
    await enter('Song 1 tags, comma separated', 'Vocal, New Tag,')
    await applyAll()

    expect(stored()[0]).toEqual({
      title: 'New Title',
      artists: ['NieN', 'AmaLee'],
      album: two,
      access: 'paid',
      charts: { CASUAL: 16, NORMAL: 17, HARD: 18, EXPERT: 19 },
      sortNumber: 9,
      tags: ['Vocal', 'New Tag'],
    })
    expect(stored().slice(1)).toEqual([bundled[2], bundled[0]])
  })

  it('toggles the access both ways', async () => {
    await press(app, 'Song 1 access: free, toggle')
    await press(app, 'Song 1 access: paid, toggle')
    expect(has('Song 1 access: free, toggle')).toBe(true)
  })

  it('suggests the tags of the draft', async () => {
    const suggested = () => app.findAll('datalist option').map((o) => o.attributes('value'))
    expect(suggested()).toEqual(['Battle', 'Event', 'Vocal'])
    await enter('Song 1 tags, comma separated', 'Anthem, Vocal')
    expect(suggested()).toEqual(['Anthem', 'Battle', 'Event', 'Vocal'])
  })

  it('takes a new album, which other rows can then choose', async () => {
    await album(1).setValue('__new__')
    await enter('Song 1 new album code', 'TTS_EP_V3')
    await enter('Song 1 new album name', 'EP Volume 3')
    expect(album(2).findAll('option').map(text)).toContain('TTS_EP_V3')

    await album(2).setValue('TTS_EP_V3')
    await applyAll()
    const added = { code: 'TTS_EP_V3', name: 'EP Volume 3' }
    expect(stored().map((song) => song.album)).toEqual([added, added, two])
  })

  it('has no changes once an album is changed back', async () => {
    await album(1).setValue('TWO')
    expect(text(app)).toContain('1 change')
    await album(1).setValue('ONE')
    expect(text(app)).toContain('no changes')
  })

  it('warns that a new title changes the ID, until the old one is back', async () => {
    expect(text(app)).not.toContain(renameWarning)
    await enter('Song 2 title', 'Middle (Remix)')
    expect(cells(1)[1]).toBe(renameWarning)
    expect(cells(0)[1]).toBe('')
    await enter('Song 2 title', 'Middle')
    expect(text(app)).not.toContain(renameWarning)
  })

  it('counts the changes', async () => {
    await enter('Song 1 HARD rating', 11)
    expect(text(app)).toContain('1 change')
    expect(text(app)).not.toContain('1 changes')
    await press(app, 'Delete song 3')
    expect(text(app)).toContain('2 changes')
  })

  it('deletes a row from the draft only', async () => {
    await press(app, 'Delete song 2')
    expect(column('title')).toEqual(['Early', 'Late'])
    answer(true)
    await press(app, 'Discard')
    expect(table()).toHaveLength(3)
  })

  it('resumes after a reload', async () => {
    await enter('Song 1 title', 'Edited')
    app = await reload(app)
    await press(app, 'Config')
    expect(isDrafting()).toBe(true)
    expect(column('title')).toEqual(['Edited', 'Middle', 'Late'])
  })
})

describe('adding rows', () => {
  const prompt = (count: string | null) => vi.stubGlobal('prompt', () => count)

  beforeEach(() => press(app, 'Edit'))

  it('adds a pack by default and focuses its first title', async () => {
    vi.stubGlobal('prompt', (_: string, preset: string) => preset)
    await press(app, 'Add rows')
    expect(column('sort number').slice(3)).toEqual(
      ['4', '5', '6', '7', '8', '9', '10', '11', '12', '13'], // after the highest, 3
    )
    expect(column('title').slice(3)).toEqual(Array(10).fill(''))
    button(app, 'Song 4 access: free, toggle')
    for (let row = 5; row <= 13; row++) button(app, `Song ${row} access: paid, toggle`)
    expect(document.activeElement).toBe(input('Song 4 title').element)
    // An added song has no ID to change yet.
    await enter('Song 4 title', 'Added')
    expect(text(app)).not.toContain(renameWarning)
  })

  it.each([
    ['1', 1],
    [' 50 ', 50],
  ])('accepts "%s"', async (count, added) => {
    prompt(count)
    await press(app, 'Add rows')
    expect(table()).toHaveLength(3 + added)
  })

  it.each(['0', '51', '2.5', 'ten', ''])('refuses "%s"', async (count) => {
    prompt(count)
    await press(app, 'Add rows')
    expect(table()).toHaveLength(3)
    expect(notice()).toBe('Enter a whole number from 1 to 50.')
  })

  it('adds nothing when cancelled', async () => {
    prompt(null)
    await press(app, 'Add rows')
    expect(table()).toHaveLength(3)
    expect(app.find('[role=alert]').exists()).toBe(false)
  })
})

describe('applying', () => {
  beforeEach(() => press(app, 'Edit'))

  it('names and marks an invalid row, and applies nothing', async () => {
    await enter('Song 2 HARD rating', 20)
    await press(app, 'Apply')
    expect(notice()).toBe('Song 2: invalid charts')
    expect(table().map((row) => row.attributes('aria-invalid'))).toEqual([
      undefined,
      'true',
      undefined,
    ])
    expect(table()[1].element.contains(document.activeElement)).toBe(true)
    expect(review().element.open).toBe(false)
    expect(isDrafting()).toBe(true)
    expect(localStorage.getItem(OVERRIDE)).toBeNull()

    await enter('Song 2 HARD rating', 19)
    await press(app, 'Apply')
    expect(app.find('[role=alert], [aria-invalid]').exists()).toBe(false)
    expect(review().element.open).toBe(true)
  })

  it('drops the error and the mark when a row is deleted', async () => {
    await enter('Song 2 HARD rating', 20)
    await press(app, 'Apply')
    expect(app.findAll('tr[aria-invalid]')).toHaveLength(1)

    await press(app, 'Delete song 1')
    expect(app.find('tr[aria-invalid]').exists()).toBe(false)
    expect(app.find('[role=alert]').exists()).toBe(false)
  })

  it('reports an emptied field', async () => {
    await enter('Song 1 sort number', '')
    await press(app, 'Apply')
    expect(notice()).toBe('Song 1: invalid sortNumber')
  })

  it('reviews what is added, changed and removed, and saves it once confirmed', async () => {
    await enter('Song 1 title', 'Renamed')
    await enter('Song 2 HARD rating', 11)
    await press(app, 'Apply')
    expect(reviewed()).toEqual(['Added 1Renamed', 'Changed 1Middle', 'Removed 1Early'])
    const json = JSON.parse(review().get('pre').text()) as DraftSong[]
    expect(json.map((song) => song.title)).toEqual(['Renamed', 'Middle', 'Late'])
    expect(localStorage.getItem(OVERRIDE)).toBeNull()

    await press(review(), 'Apply')
    expect(review().element.open).toBe(false)
    expect(isDrafting()).toBe(false)
    expect(text(app)).toContain('custom : edited')
    expect(cells(0)[1]).toBe('Renamed')
    expect(stored()).toEqual(json)
    expect(localStorage.getItem(DRAFT)).toBeNull()
  })

  it('goes back to the draft when the review is cancelled', async () => {
    await enter('Song 1 title', 'Renamed')
    await press(app, 'Apply')
    await press(review(), 'Cancel')
    expect(review().element.open).toBe(false)
    expect(value('Song 1 title')).toBe('Renamed')
    expect(localStorage.getItem(OVERRIDE)).toBeNull()
  })

  it('exports the draft from the review, which stays open', async () => {
    const files = downloads()
    await enter('Song 1 title', 'Renamed')
    await press(app, 'Apply')
    await press(review(), 'Export')
    expect(files.map((file) => file.name)).toEqual(['songs.json'])
    const exported = JSON.parse(await files[0].body.text()) as DraftSong[]
    expect(exported.map((song) => song.title)).toEqual(['Renamed', 'Middle', 'Late'])
    expect(review().element.open).toBe(true)
  })
})

it('clears the pick once its song is deleted and that is applied', async () => {
  const lane = otherWindow()
  await press(app, 'Randomizer')
  vi.spyOn(Math, 'random').mockReturnValue(0)
  await press(app, 'Randomize')
  expect(picked(app)).toBe('Late CASUAL')
  await lane.hears(pick('late', 'CASUAL'))

  await press(app, 'Config')
  await press(app, 'Edit')
  await press(app, 'Delete song 3')
  await applyAll()
  await press(app, 'Randomizer')
  expect(picked(app)).toBeNull()
})

it('leaves the IDs of untouched songs alone', async () => {
  const mine = songList({ id: 'mine', title: 'Explicit' }, { title: '星' }, { title: 'Third' })
  localStorage.setItem(OVERRIDE, JSON.stringify(mine))
  app = await reload(app)
  vi.spyOn(Math, 'random').mockReturnValue(0.4) // a chart of the second song
  await press(app, 'Randomize')
  const before = picked(app)
  expect(before).toContain('星')

  await press(app, 'Config')
  await press(app, 'Edit')
  expect(text(app)).not.toContain(renameWarning)
  await enter('Song 3 tags, comma separated', 'New')
  await press(app, 'Apply')
  expect(reviewed()).toEqual(['Added 0none', 'Changed 1Third', 'Removed 0none'])
  await press(review(), 'Apply')
  await press(app, 'Randomizer')
  expect(picked(app)).toBe(before)
})

describe('importing', () => {
  const mine = songList({ title: 'Mine' }, { title: 'Also Mine' })

  it('opens the file as a draft, and applies it under its name', async () => {
    await importSongs([{ ...mine[0], note: 'kept' }, mine[1]])
    expect(text(app)).toContain('from my-songs.json')
    expect(column('title')).toEqual(['Mine', 'Also Mine'])
    expect(localStorage.getItem(OVERRIDE)).toBeNull()

    await applyAll()
    expect(text(app)).toContain('custom : my-songs.json')
    expect(stored()).toEqual([{ ...mine[0], note: 'kept' }, mine[1]])
  })

  it.each([
    ['another type of file', 'songs.txt', '[]', 'Please choose a JSON file.'],
    ['a file without a list', 'songs.json', '{}', 'Song list must be a JSON array.'],
  ])('refuses %s', async (_, name, body, message) => {
    await choose(new File([body], name))
    expect(notice()).toBe(message)
    expect(isDrafting()).toBe(false)
  })

  it('does nothing when no file is chosen', async () => {
    await choose()
    expect(isDrafting()).toBe(false)
    expect(app.find('[role=alert]').exists()).toBe(false)
  })

  it('shows missing fields as empty until they are filled', async () => {
    const [first, second, third] = songList({}, {}, {})
    const { EXPERT: _, ...charts } = third.charts
    await importSongs([first, second, { ...third, charts }])
    expect(column('EXPERT rating')).toEqual(['14', '14', ''])
    await press(app, 'Apply')
    expect(notice()).toBe('Song 3: invalid charts')

    await enter('Song 3 EXPERT rating', 15)
    await applyAll()
    expect(stored()).toEqual([first, second, { ...third, charts: { ...charts, EXPERT: 15 } }])
  })

  it('warns of a new ID only for songs in the active list', async () => {
    await importSongs(songList({ title: 'Mine' }, { title: '' }, { title: 'Early' }))
    await enter('Song 1 title', 'Renamed')
    expect(text(app)).not.toContain(renameWarning)
    await enter('Song 3 title', 'Renamed Too')
    expect(cells(2)[1]).toBe(renameWarning)
  })

  it('can fill an entry that holds nothing, or only wrong types', async () => {
    const wrong = { title: 1, artists: 'x', album: null, access: 5, charts: null, tags: {} }
    await importSongs([{}, { ...wrong, sortNumber: '1' }])
    for (const row of [1, 2]) {
      for (const field of ['sort number', 'title', 'artists, comma separated', 'HARD rating'])
        expect(value(`Song ${row} ${field}`)).toBe('')
      expect(value(`Song ${row} tags, comma separated`)).toBe('')
      expect(album(row).element.value).toBe('')

      await enter(`Song ${row} sort number`, row)
      await enter(`Song ${row} title`, `Filled ${row}`)
      await enter(`Song ${row} artists, comma separated`, 'Someone')
      await album(row).setValue('__new__')
      await enter(`Song ${row} new album code`, 'NEW')
      await enter(`Song ${row} new album name`, 'New')
      await press(app, `Song ${row} access: not set, toggle`)
      for (const name of ['CASUAL', 'NORMAL', 'HARD', 'EXPERT'])
        await enter(`Song ${row} ${name} rating`, 5)
      await enter(`Song ${row} tags, comma separated`, '')
    }
    await applyAll()
    const filled = {
      artists: ['Someone'],
      album: { code: 'NEW', name: 'New' },
      access: 'free',
      charts: { CASUAL: 5, NORMAL: 5, HARD: 5, EXPERT: 5 },
      tags: [],
    }
    expect(stored()).toEqual([
      { ...filled, title: 'Filled 1', sortNumber: 1 },
      { ...filled, title: 'Filled 2', sortNumber: 2 },
    ])
  })

  it('asks before it replaces a changed draft', async () => {
    await press(app, 'Edit')
    await enter('Song 1 title', 'Edited')
    const asking = answer(false)
    await importSongs(mine)
    expect(asking).toHaveBeenCalledOnce()
    expect(column('title')).toEqual(['Edited', 'Middle', 'Late'])

    asking.mockReturnValue(true)
    await importSongs(mine)
    expect(column('title')).toEqual(['Mine', 'Also Mine'])
  })

  it('replaces an unchanged draft at once', async () => {
    const asking = answer(false)
    await press(app, 'Edit')
    await importSongs(mine)
    expect(asking).not.toHaveBeenCalled()
    expect(column('title')).toEqual(['Mine', 'Also Mine'])
  })
})

describe('discarding', () => {
  beforeEach(() => press(app, 'Edit'))

  it('asks first when there are changes', async () => {
    await enter('Song 1 title', 'Edited')
    const asking = answer(false)
    await press(app, 'Discard')
    expect(value('Song 1 title')).toBe('Edited')

    asking.mockReturnValue(true)
    await press(app, 'Discard')
    expect(isDrafting()).toBe(false)
    expect(cells(0)[1]).toBe('Early')
    expect(localStorage.getItem(DRAFT)).toBeNull()
  })

  it('ends an unchanged draft at once', async () => {
    const asking = answer(false)
    await press(app, 'Discard')
    expect(asking).not.toHaveBeenCalled()
    expect(isDrafting()).toBe(false)
  })
})

it('does not reload the songs of a window when another saves its draft', async () => {
  const before = asked('/songs.json')
  window.dispatchEvent(new StorageEvent('storage', { key: DRAFT }))
  await settle()
  expect(asked('/songs.json')).toBe(before)
})
