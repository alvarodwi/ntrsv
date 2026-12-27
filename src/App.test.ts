import { expect, it, vi } from 'vitest'

import { button, openApp, press, says } from '@/testing/app'
import { asked, serve } from '@/testing/server'
import { songList } from '@/testing/songs'

it('opens the main page, which draws from the bundled list', async () => {
  serve('/songs.json', songList({ title: 'Be My Star', album: { name: 'First', code: 'TTS' } }))
  const app = await openApp('/')
  await says(app, 'Ready to Randomize')
  await vi.waitFor(() => button(app, 'TTS'))

  await press(app, 'Randomize')
  await says(app, 'Be My Star')
  expect(asked('/songs.json')).toBe(1)
})

// The pick above lives in a module, so this also shows that the cleanup resets it.
it('opens the lane cover, on standby', async () => {
  const app = await openApp('/lane')
  await says(app, 'Standing By')
  await vi.waitFor(() => expect(asked('/songs.json')).toBe(1))
  expect(app.find('header').exists()).toBe(false)
})
