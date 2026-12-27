import type { VueWrapper } from '@vue/test-utils'
import { beforeEach, expect, it, vi } from 'vitest'

import { openApp, press, text } from '@/testing/app'
import { serve, settle } from '@/testing/server'
import { songList } from '@/testing/songs'
import { changedElsewhere, filters, otherWindow, pick } from '@/testing/windows'

const paid = { title: 'Paid', access: 'paid' as const }
const star = {
  title: 'Be My Star',
  artists: ['First Singer', 'Second Singer'],
  album: { name: 'Tracing the Stars', code: 'TTS' },
  charts: { CASUAL: 3, NORMAL: 7, HARD: 11, EXPERT: 15 },
}
const noMatch = 'No charts match the current filters'

let app: VueWrapper
let main: ReturnType<typeof otherWindow>

/** Opens the lane cover and waits until it asks for the state, so its songs are in. */
async function openLane() {
  app = await openApp('/lane')
  await main.hears({ type: 'REQUEST_STATE' })
}

beforeEach(() => {
  serve('/songs.json', songList(paid, star))
  main = otherWindow()
})

/** Presses Randomize with the draw landing on the first chart of the pool. */
async function randomize() {
  vi.spyOn(Math, 'random').mockReturnValue(0)
  await press(app, 'Randomize')
}

function expectStandby() {
  expect(text(app)).toContain('Standing By')
  expect(text(app)).toContain('Randomize from the main window')
  expect(app.find('button').exists()).toBe(false)
}

function expectChart(...words: string[]) {
  for (const word of words) expect(text(app)).toContain(word)
  expect(text(app)).not.toContain('Standing By')
}

it('stands by until there is a pick, and again once it is cleared', async () => {
  await openLane()
  // The main page's answer when it has no pick.
  await main.post(filters({ minRating: 2 }))
  expectStandby()
  await main.post({ type: 'CLEAR_RESULT' })
  expectStandby()
  await main.post(pick('unknown', 'HARD'))
  expectStandby()

  await main.post(pick('be-my-star', 'EXPERT'))
  expectChart('Be My Star')
  await main.post({ type: 'CLEAR_RESULT' })
  expectStandby()
})

it('shows the pick it gets on opening', async () => {
  await openLane()
  await main.post(pick('be-my-star', 'EXPERT', 'SYNC_RESULT'))
  expectChart('15', 'EXPERT', 'TTS', 'Be My Star', 'First Singer, Second Singer')
})

it('keeps its pick when it gets one for a song it does not know', async () => {
  await openLane()
  await main.post(pick('be-my-star', 'EXPERT'))
  await main.post(pick('unknown', 'HARD'))
  expectChart('Be My Star', 'EXPERT')
})

it('draws with the filters of the main page and sends the pick once', async () => {
  await openLane()
  await main.post(pick('be-my-star', 'EXPERT'))
  await randomize()
  expectChart('Paid', 'CASUAL')
  await main.hears(pick('paid', 'CASUAL'))

  await main.post(filters({ includePaid: false, difficulties: ['HARD'] }))
  await randomize()
  expectChart('Be My Star', 'HARD', '11')
  await main.hears(pick('be-my-star', 'HARD'))
})

it('keeps its pick and says so when nothing matches, until a filter changes', async () => {
  await openLane()
  await main.post(pick('be-my-star', 'EXPERT'))
  await main.post(filters({ minRating: 16 }))
  expect(text(app)).not.toContain(noMatch)

  // Nothing is sent: the test would fail on a message it doesn't expect.
  await randomize()
  expectChart('Be My Star', 'EXPERT', noMatch)

  await main.post(filters({ minRating: 15 }))
  expectChart('Be My Star', 'EXPERT')
  expect(text(app)).not.toContain(noMatch)
})

it('drops the notice when a pick comes in', async () => {
  await openLane()
  await main.post(pick('be-my-star', 'EXPERT'))
  await main.post(filters({ minRating: 17 }))
  await randomize()
  expectChart(noMatch)

  await main.post(pick('be-my-star', 'NORMAL'))
  expectChart('Be My Star', 'NORMAL')
  expect(text(app)).not.toContain(noMatch)
})

it('opens with the custom list when one is stored', async () => {
  localStorage.setItem(
    'ntrsv-songs-json-override',
    JSON.stringify(songList({ title: 'Custom Song' })),
  )
  await openLane()
  await main.post(pick('custom-song', 'HARD'))
  expectChart('Custom Song')
})

it('reloads its songs when another window applies or resets a list', async () => {
  await openLane()
  await main.post(pick('be-my-star', 'EXPERT'))

  changedElsewhere(songList({ ...star, artists: ['New Singer'] }, { title: 'Added' }))
  await settle()
  expectChart('Be My Star', 'EXPERT', 'New Singer')
  await main.post(pick('added', 'HARD'))
  expectChart('Added', 'HARD')

  // The bundled list doesn't have the added song.
  changedElsewhere(null)
  await settle()
  expectStandby()
  await main.post(pick('be-my-star', 'EXPERT'))
  expectChart('First Singer, Second Singer')
})
