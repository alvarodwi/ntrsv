import type { VueWrapper } from '@vue/test-utils'
import { beforeEach, expect, it, vi } from 'vitest'

import { button, drawable, openApp, press, text } from '@/testing/app'
import { serve } from '@/testing/server'
import { songList } from '@/testing/songs'

const main = { name: 'Main Album', code: 'MAIN' }
const extra = { name: 'Extra Album', code: 'EXTRA' }

let app: VueWrapper

beforeEach(async () => {
  serve(
    '/songs.json',
    songList(
      { title: 'Free', album: main, tags: ['Vocal'] },
      { title: 'Paid', album: main, access: 'paid', tags: ['Battle', 'Vocal'] },
      {
        title: 'Extra',
        album: extra,
        access: 'paid',
        tags: ['Event'],
        charts: { CASUAL: 3, NORMAL: 7, HARD: 12, EXPERT: 19 },
      },
    ),
  )
  app = await openApp('/')
  await vi.waitFor(() => button(app, 'MAIN'))
})

const isOn = (name: string) => button(app, name).attributes('aria-pressed') === 'true'
const isDisabled = (name: string) => button(app, name).element.disabled
const canReset = () => app.findAll('button').some((b) => text(b) === 'Reset filters')

const slider = (name: 'Min' | 'Max') => {
  const label = app.findAll('label').find((l) => text(l).startsWith(name))
  return label!.get<HTMLInputElement>('input[type=range]')
}
const range = () => [slider('Min').element.value, slider('Max').element.value]

const everyChart = ['Free', 'Paid', 'Extra'].flatMap((title) =>
  ['CASUAL', 'NORMAL', 'HARD', 'EXPERT'].map((difficulty) => `${title} ${difficulty}`),
)

it('lets every chart through by default, paid songs included', async () => {
  for (const name of ['CASUAL', 'NORMAL', 'HARD', 'EXPERT', 'MAIN', 'EXTRA', 'Vocal'])
    expect(isOn(name)).toBe(false)
  expect([isOn('FREE'), isOn('PAID')]).toEqual([true, true])
  expect(range()).toEqual(['1', '19'])
  expect(canReset()).toBe(false)
  expect(await drawable(app)).toEqual(everyChart)
})

it('keeps the charts of the selected difficulties', async () => {
  await press(app, 'HARD')
  await press(app, 'EXPERT')
  expect(await drawable(app)).toEqual([
    'Free HARD',
    'Free EXPERT',
    'Paid HARD',
    'Paid EXPERT',
    'Extra HARD',
    'Extra EXPERT',
  ])

  await press(app, 'HARD')
  expect(await drawable(app)).toEqual(['Free EXPERT', 'Paid EXPERT', 'Extra EXPERT'])
})

it('keeps the charts within the rating range, both ends included', async () => {
  await slider('Min').setValue(10)
  await slider('Max').setValue(14)
  expect(await drawable(app)).toEqual([
    'Free HARD',
    'Free EXPERT',
    'Paid HARD',
    'Paid EXPERT',
    'Extra HARD',
  ])
})

it('moves one end of the rating range along when the other passes it', async () => {
  expect(slider('Min').attributes()).toMatchObject({ min: '1', max: '19' })
  expect(slider('Max').attributes()).toMatchObject({ min: '1', max: '19' })

  await slider('Max').setValue(12)
  await slider('Min').setValue(15)
  expect(range()).toEqual(['15', '15'])

  await slider('Max').setValue(8)
  expect(range()).toEqual(['8', '8'])
})

it('lists each album once and keeps the songs of the selected ones', async () => {
  const albums = app.get('[aria-labelledby=albums-heading]').findAll('button')
  expect(albums.map(text)).toEqual(['MAIN', 'EXTRA'])

  await press(app, 'EXTRA')
  expect(await drawable(app)).toEqual(everyChart.slice(8))
})

it('lists each tag once, sorted, and keeps the songs with any selected one', async () => {
  const tags = app.findAll('section').find((s) => s.element.children[0]?.textContent === 'Tags')
  expect(tags!.findAll('button').map(text)).toEqual(['Battle', 'Event', 'Vocal'])

  await press(app, 'Battle')
  await press(app, 'Event')
  expect(await drawable(app)).toEqual(everyChart.slice(4))
})

it('keeps only what passes every filter', async () => {
  await press(app, 'MAIN')
  await press(app, 'Battle')
  await press(app, 'HARD')
  await press(app, 'EXPERT')
  await slider('Min').setValue(11)
  expect(await drawable(app)).toEqual(['Paid EXPERT'])

  // Only paid songs have this tag.
  await press(app, 'PAID')
  expect(await drawable(app)).toEqual([])
})

it('drops paid songs while PAID is off', async () => {
  await press(app, 'PAID')
  expect(isOn('PAID')).toBe(false)
  expect(await drawable(app)).toEqual(everyChart.slice(0, 4))

  await press(app, 'Vocal')
  expect(await drawable(app)).toEqual(everyChart.slice(0, 4))
})

it('keeps FREE on when pressed', async () => {
  expect(button(app, 'FREE').attributes('aria-disabled')).toBe('true')
  await press(app, 'FREE')
  expect(isOn('FREE')).toBe(true)
  expect(await drawable(app)).toEqual(everyChart)
})

it('deselects and disables paid-only albums while PAID is off', async () => {
  await press(app, 'MAIN')
  await press(app, 'EXTRA')

  await press(app, 'PAID')
  expect([isOn('EXTRA'), isDisabled('EXTRA')]).toEqual([false, true])
  expect([isOn('MAIN'), isDisabled('MAIN')]).toEqual([true, false])
  for (const tag of ['Battle', 'Event', 'Vocal']) expect(isDisabled(tag)).toBe(false)

  await press(app, 'PAID')
  expect([isOn('EXTRA'), isDisabled('EXTRA')]).toEqual([false, false])
  expect(isOn('MAIN')).toBe(true)
})

it('resets every filter, and offers it only while there is something to reset', async () => {
  for (const name of ['HARD', 'MAIN', 'Vocal', 'PAID']) await press(app, name)
  await slider('Min').setValue(5)
  await slider('Max').setValue(9)

  await press(app, 'Reset filters')
  for (const name of ['HARD', 'MAIN', 'Vocal']) expect(isOn(name)).toBe(false)
  expect(isOn('PAID')).toBe(true)
  expect(range()).toEqual(['1', '19'])
  expect(canReset()).toBe(false)
})

it.each(['EXPERT', 'EXTRA', 'Battle', 'PAID'])('offers a reset for %s alone', async (name) => {
  await press(app, name)
  expect(canReset()).toBe(true)
  await press(app, 'Reset filters')
  expect(canReset()).toBe(false)
})

it.each([
  ['Min', 2],
  ['Max', 18],
] as const)('offers a reset for the %s rating alone', async (end, rating) => {
  await slider(end).setValue(rating)
  expect(canReset()).toBe(true)
})

it('does not save the filters', async () => {
  for (const name of ['HARD', 'MAIN', 'Vocal', 'PAID']) await press(app, name)
  expect(Object.keys(localStorage)).toEqual(['theme'])
})
