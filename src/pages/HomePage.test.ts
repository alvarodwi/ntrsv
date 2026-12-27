import type { VueWrapper } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'

import { button, openApp, picked, press, says, text } from '@/testing/app'
import { asked, serve, settle } from '@/testing/server'
import { songList } from '@/testing/songs'

const isCurrent = (app: VueWrapper, tab: string) =>
  button(app, tab).attributes('aria-current') === 'page'

/** What the browser does here when another window saves a song list, or removes it with null. */
function changedElsewhere(songs: ReturnType<typeof songList> | null) {
  const key = 'ntrsv-songs-json-override'
  if (songs) localStorage.setItem(key, JSON.stringify(songs))
  else localStorage.removeItem(key)
  window.dispatchEvent(new StorageEvent('storage', { key }))
}

it('has the tabs, the lane cover and the theme button in the top bar', async () => {
  const app = await openApp('/')
  const bar = app.get('header')
  expect(text(bar)).toContain('NTRSV')
  expect(bar.findAll('button').map((b) => b.attributes('aria-label') ?? text(b))).toEqual([
    'Randomizer',
    'Config',
    'Use Lane Cover',
    'Switch to dark theme',
  ])
})

it('starts on the Randomizer tab and switches without loading the songs again', async () => {
  const app = await openApp('/')
  await vi.waitFor(() => button(app, 'ONE'))
  expect([isCurrent(app, 'Randomizer'), isCurrent(app, 'Config')]).toEqual([true, false])

  await press(app, 'Config')
  expect([isCurrent(app, 'Randomizer'), isCurrent(app, 'Config')]).toEqual([false, true])
  expect(app.find('[aria-label="Song list"]').exists()).toBe(true)
  expect(app.find('[aria-label=Filters]').exists()).toBe(false)

  await press(app, 'Randomizer')
  expect(app.find('[aria-label=Filters]').exists()).toBe(true)
  await settle()
  expect(asked('/songs.json')).toBe(1)
})

it('has its own theme button in the mobile header', async () => {
  const app = await openApp('/')
  const mobile = app.findAll('header')[1]
  await press(mobile, 'Switch to dark theme')
  expect(document.documentElement.classList.contains('dark')).toBe(true)
  button(mobile, 'Switch to light theme')
})

it('shows the same version in the mobile header and the footer', async () => {
  const app = await openApp('/')
  const line = `Nikke Tracing the Stars Random Selector v${__APP_VERSION__}`
  expect(text(app.findAll('header')[1])).toContain(line)
  expect(text(app.get('footer'))).toBe(line)
})

it('opens the lane cover in a small window, centered near the top of this one', async () => {
  for (const [name, value] of Object.entries({ screenX: 100, screenY: 50, outerWidth: 1640 }))
    vi.stubGlobal(name, value)
  const open = vi.spyOn(window, 'open').mockReturnValue(null)
  const app = await openApp('/')
  await press(app, 'Use Lane Cover')
  expect(open).toHaveBeenCalledExactlyOnceWith(
    '/#/lane',
    'lane-cover',
    'width=640,height=160,left=600,top=134',
  )
})

it('stays usable when the song list fails to load', async () => {
  const logged = vi.spyOn(console, 'error').mockImplementation(() => {})
  serve('/songs.json', { not: 'a list' })
  const app = await openApp('/')
  await vi.waitFor(() =>
    expect(logged).toHaveBeenCalledWith('Could not load the song list.', expect.any(Error)),
  )

  await says(app, 'Ready to Randomize')
  await press(app, 'Randomize')
  await says(app, 'No matches')
})

it('takes over a song list changed in another window', async () => {
  const app = await openApp('/')
  await vi.waitFor(() => button(app, 'ONE'))

  changedElsewhere(songList({ album: { name: 'Album Two', code: 'TWO' }, tags: ['New'] }))
  await vi.waitFor(() => button(app, 'TWO'))
  button(app, 'New')
  expect(app.findAll('button').map(text)).not.toContain('ONE')

  changedElsewhere(null)
  await vi.waitFor(() => button(app, 'ONE'))
})

it('shows its pick from the changed list, and clears it once the song is gone', async () => {
  serve('/songs.json', songList({ title: 'Kept' }))
  const app = await openApp('/')
  await vi.waitFor(() => button(app, 'ONE'))
  vi.spyOn(Math, 'random').mockReturnValue(0)
  await press(app, 'Randomize')
  expect(picked(app)).toBe('Kept CASUAL')

  changedElsewhere(songList({ title: 'Kept', artists: ['New Artist'] }))
  await says(app, 'New Artist')
  expect(picked(app)).toBe('Kept CASUAL')

  changedElsewhere(songList({ title: 'Another' }))
  await says(app, 'Ready to Randomize')
  expect(picked(app)).toBeNull()
})
