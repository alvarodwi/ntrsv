import type { VueWrapper } from '@vue/test-utils'
import { beforeEach, expect, it, vi } from 'vitest'

import { button, openApp, picked, press, text } from '@/testing/app'
import { serve } from '@/testing/server'
import { songList } from '@/testing/songs'
import { filters, otherWindow, pick } from '@/testing/windows'

// The main page's side. LaneCoverPage.test.ts has the lane cover's.

let app: VueWrapper
let popup: ReturnType<typeof otherWindow>

beforeEach(async () => {
  serve(
    '/songs.json',
    songList(
      { title: 'Be My Star', album: { name: 'Main Album', code: 'MAIN' } },
      { title: 'Other', album: { name: 'Extra Album', code: 'EXTRA' }, tags: ['Event'] },
    ),
  )
  popup = otherWindow()
  app = await openApp('/')
  await vi.waitFor(() => button(app, 'MAIN'))
})

const isOn = (name: string) => button(app, name).attributes('aria-pressed') === 'true'
const result = () => text(app.get('[aria-live=polite]'))

/** Presses Randomize with the draw landing on the first chart of the pool. */
async function randomize() {
  vi.spyOn(Math, 'random').mockReturnValue(0)
  await press(app, 'Randomize')
}

it('sends each pick once to every other window, without the filters', async () => {
  const secondTab = otherWindow()
  await randomize()
  await popup.hears(pick('be-my-star', 'CASUAL'))
  await secondTab.hears(pick('be-my-star', 'CASUAL'))
})

it('shows a pick from another window, and ignores a song it does not know', async () => {
  await popup.post(pick('other', 'HARD'))
  expect(picked(app)).toBe('Other HARD')

  await popup.post(pick('unknown', 'EXPERT'))
  expect(picked(app)).toBe('Other HARD')
})

it('sends a clear when nothing matches', async () => {
  await randomize()
  await popup.hears(pick('be-my-star', 'CASUAL'))
  await press(app, 'MAIN')
  await popup.hears(filters({ albums: ['MAIN'] }))
  await press(app, 'Event')
  await popup.hears(filters({ albums: ['MAIN'], tags: ['Event'] }))

  await randomize()
  await popup.hears({ type: 'CLEAR_RESULT' })
})

it('ends "No matches" on a pick from another window', async () => {
  await popup.post(filters({ albums: ['MAIN'], tags: ['Event'] }))
  await randomize()
  await popup.hears({ type: 'CLEAR_RESULT' })
  expect(result()).toContain('No matches')

  await popup.post(pick('other', 'HARD'))
  expect(picked(app)).toBe('Other HARD')
  await popup.post({ type: 'CLEAR_RESULT' })
  expect(result()).toContain('Ready to Randomize')
})

it('clears its pick when another window does, and stays empty without one', async () => {
  await popup.post(pick('other', 'HARD'))
  for (let i = 0; i < 2; i++) {
    await popup.post({ type: 'CLEAR_RESULT' })
    expect(picked(app)).toBeNull()
    expect(result()).toContain('Ready to Randomize')
  }
})

it('sends its filters on every change, and the defaults on a reset', async () => {
  await press(app, 'HARD')
  await popup.hears(filters({ difficulties: ['HARD'] }))
  await press(app, 'EXTRA')
  await popup.hears(filters({ difficulties: ['HARD'], albums: ['EXTRA'] }))
  await press(app, 'PAID')
  // EXTRA has a free song, so it stays selected.
  await popup.hears(filters({ difficulties: ['HARD'], albums: ['EXTRA'], includePaid: false }))

  await press(app, 'Reset filters')
  await popup.hears(filters())
})

it('answers a lane cover that opens before any pick with its filters only', async () => {
  await popup.post({ type: 'REQUEST_STATE' })
  await popup.hears(filters())
})

it('answers with its pick and then its filters, from the Config tab too', async () => {
  await press(app, 'NORMAL')
  await popup.hears(filters({ difficulties: ['NORMAL'] }))
  await randomize()
  await popup.hears(pick('be-my-star', 'NORMAL'))

  await press(app, 'Config')
  await popup.post({ type: 'REQUEST_STATE' })
  await popup.hears(
    pick('be-my-star', 'NORMAL', 'SYNC_RESULT'),
    filters({ difficulties: ['NORMAL'] }),
  )
})

it('takes over filters from another tab without sending them back', async () => {
  await popup.post(
    filters({
      difficulties: ['EXPERT'],
      tags: ['Event'],
      albums: ['EXTRA'],
      minRating: 3,
      maxRating: 15,
      includePaid: false,
    }),
  )
  for (const name of ['EXPERT', 'Event', 'EXTRA']) expect(isOn(name)).toBe(true)
  for (const name of ['CASUAL', 'MAIN', 'PAID']) expect(isOn(name)).toBe(false)
  const sliders = app.findAll<HTMLInputElement>('input[type=range]')
  expect(sliders.map((s) => s.element.value)).toEqual(['3', '15'])
})

it('sends a change that returns to the filters it last took over', async () => {
  await popup.post(filters({ difficulties: ['CASUAL'] }))
  await press(app, 'HARD')
  await popup.hears(filters({ difficulties: ['CASUAL', 'HARD'] }))
  await press(app, 'HARD')
  await popup.hears(filters({ difficulties: ['CASUAL'] }))
})
