import { afterEach, beforeEach, expect } from 'vitest'

import { songList } from '@/testing/songs'

// The app's own server for a test file: importing this replaces fetch.

let answers = new Map<string, unknown>()

/** Answers an address with this JSON for the rest of the test. */
export const serve = (path: string, body: unknown) => void answers.set(path, body)

let requests: string[] = []
/** How many times this test asked for an address. */
export const asked = (path: string) => requests.filter((r) => r === path).length

// The app catches the error of a failed request, so unknown ones are kept to fail the test.
let unexpected: string[] = []
const waiting = new Set<Promise<Response>>()
// Kept from before a test fakes the timers.
const later = globalThis.setTimeout

async function answer(input: RequestInfo | URL): Promise<Response> {
  const url = new URL(input instanceof Request ? input.url : input, location.href)
  const path = url.origin === location.origin ? url.pathname + url.search : url.href
  requests.push(path)
  // Never at once, as on a real network.
  await new Promise((resolve) => later(resolve, 0))
  if (answers.has(path)) return Response.json(answers.get(path))
  unexpected.push(path)
  throw new TypeError(`No answer for ${path} in this test`)
}

globalThis.fetch = (input: RequestInfo | URL) => {
  const reply = answer(input)
  waiting.add(reply)
  const done = () => waiting.delete(reply)
  reply.then(done, done)
  return reply
}

/** Waits until every request is answered and the app has dealt with the answer. */
export async function settle() {
  do {
    await Promise.allSettled(waiting)
    await new Promise((resolve) => later(resolve, 0))
  } while (waiting.size)
}

beforeEach(() => {
  requests = []
  answers = new Map([['/songs.json', songList({}, {}, {})]])
})

afterEach(async () => {
  await settle()
  const found = unexpected
  unexpected = []
  expect(found, 'Requests the test has no answer for').toEqual([])
})
