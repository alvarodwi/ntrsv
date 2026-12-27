import { enableAutoUnmount, mount, type DOMWrapper, type VueWrapper } from '@vue/test-utils'
import { createPinia, disposePinia, setActivePinia, type Pinia } from 'pinia'
import { afterEach, beforeEach, expect, vi, type MockInstance } from 'vitest'

import App from '@/App.vue'
import { useLaneSync } from '@/composables/useLaneSync'
import { router } from '@/router'
import { onLaneEvent } from '@/services/channel'
import { settle } from '@/testing/server'

// A browser never reports a cancelled animation as an unhandled rejection. happy-dom does.
const cancel = Reflect.get<Animation, 'cancel'>(Animation.prototype, 'cancel')
Animation.prototype.cancel = function () {
  this.finished.catch(() => {})
  cancel.call(this)
}

let pinia: Pinia
let listening: MockInstance<typeof window.addEventListener>

beforeEach(() => {
  pinia = createPinia()
  setActivePinia(pinia)
  listening = vi.spyOn(window, 'addEventListener')
})

/** Opens the whole app at an address, as a browser would, with fresh stores. */
export async function openApp(path: '/' | '/lane') {
  // Before mounting, or the router starts from the address the last test ended on.
  await router.push(path)
  return mount(App, { attachTo: document.body, global: { plugins: [pinia, router] } })
}

/** Reloads the main page: the app starts over with only what is in storage. */
export async function reload(app: VueWrapper) {
  await settle()
  app.unmount()
  disposePinia(pinia)
  pinia = createPinia()
  setActivePinia(pinia)
  return openApp('/')
}

// What outlives a mounted app. `lastApplied` in useLaneSync.ts can't be reset, so use a different filter in each sync test.
afterEach(async () => {
  // The lane cover starts listening only once its songs are in.
  await settle()
  useLaneSync().selected.value = null
  onLaneEvent(() => {})
  for (const [type, listener] of listening.mock.calls)
    if (type === 'storage') window.removeEventListener(type, listener)
  disposePinia(pinia)
  localStorage.clear()
  document.documentElement.classList.remove('dark')
})
// Last, so it runs first.
enableAutoUnmount(afterEach)

type Within = Pick<VueWrapper, 'findAll'> | Pick<DOMWrapper<Element>, 'findAll'>

const tidy = (text: string) => text.replace(/\s+/g, ' ').trim()

/** The first element with this accessible name: its aria-label, or else its text. */
export function named<E extends Element>(within: Within, selector: string, name: string) {
  const all = within.findAll<E>(selector)
  const nameOf = (e: DOMWrapper<E>) => tidy(e.attributes('aria-label') ?? e.text())
  const found = all.find((e) => nameOf(e) === name)
  if (!found)
    throw new Error(`No ${selector} named "${name}" among: ${all.map(nameOf).join(' | ')}`)
  return found
}

export const button = (within: Within, name: string) =>
  named<HTMLButtonElement>(within, 'button', name)

export const press = (within: Within, name: string) => button(within, name).trigger('click')

/** What an element says, on one line. Neighbouring elements have no space between them. */
export const text = (e: { text: () => string }) => tidy(e.text())

/** Waits until the page says these words. */
export const says = (within: { text: () => string }, words: string) =>
  vi.waitFor(() => expect(text(within)).toContain(words))

/** The chart on show, such as "Song 1 HARD", or null without one. */
export function picked(app: VueWrapper) {
  const chart = app.findAll('li').find((li) => text(li).includes('selected'))
  return chart ? `${text(app.get('h2'))} ${text(chart).split(' ')[0]}` : null
}

/** Every chart Randomize can pick, in list order. It presses 16 times, so no more than 16 charts. */
export async function drawable(app: VueWrapper) {
  const random = vi.spyOn(Math, 'random')
  const found = new Set<string>()
  for (let i = 0; i < 16; i++) {
    random.mockReturnValue((i + 0.5) / 16)
    await press(app, 'Randomize')
    const pick = picked(app)
    if (pick) found.add(pick)
  }
  random.mockRestore()
  return [...found]
}
