import { expect, it, vi } from 'vitest'

import { button, openApp, press } from '@/testing/app'

const isDark = () => document.documentElement.classList.contains('dark')

const systemPrefers = (scheme: 'light' | 'dark') =>
  vi
    .spyOn(window, 'matchMedia')
    .mockImplementation((query) =>
      Object.assign(new EventTarget() as MediaQueryList, { matches: query.includes(scheme) }),
    )

it.each(['light', 'dark'] as const)('follows and saves the system theme: %s', async (scheme) => {
  systemPrefers(scheme)
  await openApp('/')
  expect(isDark()).toBe(scheme === 'dark')
  expect(localStorage.getItem('theme')).toBe(scheme)
})

it('uses the saved theme over that of the system', async () => {
  systemPrefers('light')
  localStorage.setItem('theme', 'dark')
  await openApp('/')
  expect(isDark()).toBe(true)
})

it('is switched and saved by the button in the header', async () => {
  localStorage.setItem('theme', 'light')
  const app = await openApp('/')
  const header = app.get('header')

  await press(header, 'Switch to dark theme')
  expect(isDark()).toBe(true)
  expect(localStorage.getItem('theme')).toBe('dark')

  await press(header, 'Switch to light theme')
  expect(isDark()).toBe(false)
  expect(localStorage.getItem('theme')).toBe('light')
  button(header, 'Switch to dark theme')
})

it('has no switch on the lane cover', async () => {
  const app = await openApp('/lane')
  expect(app.find('[aria-label^="Switch to"]').exists()).toBe(false)
})
