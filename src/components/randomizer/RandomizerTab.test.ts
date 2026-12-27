import type { VueWrapper } from '@vue/test-utils'
import { beforeEach, expect, it, vi } from 'vitest'

import { button, openApp, picked, press, text } from '@/testing/app'
import { serve } from '@/testing/server'
import { songList } from '@/testing/songs'

let app: VueWrapper

beforeEach(async () => {
  serve(
    '/songs.json',
    songList(
      {
        title: 'Be My Star',
        artists: ['First Singer', 'Second Singer'],
        album: { name: 'Main Album', code: 'MAIN' },
        charts: { CASUAL: 3, NORMAL: 7, HARD: 11, EXPERT: 15 },
      },
      { title: 'Other', album: { name: 'Extra Album', code: 'EXTRA' }, tags: ['Event'] },
    ),
  )
  app = await openApp('/')
  await vi.waitFor(() => button(app, 'MAIN'))
})

const result = () => text(app.get('[aria-live=polite]'))

/** Presses Randomize with the draw landing this far into the pool, from 0 up to 1. */
async function randomize(at: number) {
  vi.spyOn(Math, 'random').mockReturnValue(at)
  await press(app, 'Randomize')
}

/** Leaves no chart: Event is not a tag of the MAIN song. */
async function excludeEverything() {
  await press(app, 'MAIN')
  await press(app, 'Event')
}

it('waits for the first pick', () => {
  expect(result()).toContain('Ready to Randomize')
  expect(picked(app)).toBeNull()
})

it('gives every chart in the pool an equal share of the draw', async () => {
  await press(app, 'HARD')
  await press(app, 'EXPERT')

  const picks = []
  for (const at of [0, 0.249, 0.25, 0.499, 0.5, 0.749, 0.75, 0.999]) {
    await randomize(at)
    picks.push(picked(app))
  }
  expect(picks).toEqual(
    ['Be My Star HARD', 'Be My Star EXPERT', 'Other HARD', 'Other EXPERT'].flatMap((c) => [c, c]),
  )
})

it('can pick the same chart twice', async () => {
  await randomize(0)
  expect(picked(app)).toBe('Be My Star CASUAL')
  await randomize(0)
  expect(picked(app)).toBe('Be My Star CASUAL')
})

it('shows the song with all its charts, the picked one labelled', async () => {
  await press(app, 'MAIN')
  await randomize(0.999)

  for (const words of ['Be My Star', 'First Singer, Second Singer', 'Main Album'])
    expect(result()).toContain(words)
  expect(app.findAll('li').map(text)).toEqual([
    'CASUAL 3',
    'NORMAL 7',
    'HARD 11',
    'EXPERT selected 15',
  ])
})

it('replaces the result with "No matches" when nothing passes the filters', async () => {
  await randomize(0)
  await excludeEverything()
  expect(picked(app)).toBe('Be My Star CASUAL')

  await randomize(0)
  expect(result()).toContain('No matches')
  expect(result()).toContain('Try widening them')
  expect(result()).not.toContain('Be My Star')
})

it('shows "No matches" before any pick, until a filter changes', async () => {
  await excludeEverything()
  expect(result()).toContain('Ready to Randomize')
  await randomize(0)
  expect(result()).toContain('No matches')

  await press(app, 'Event')
  expect(result()).toContain('Ready to Randomize')
  await randomize(0)
  expect(picked(app)).toBe('Be My Star CASUAL')
})
