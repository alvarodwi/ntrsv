import { afterEach, expect, vi } from 'vitest'

import { settle } from '@/testing/server'
import type { songList } from '@/testing/songs'
import type { Difficulty } from '@/types/difficulty'
import type { FilterSnapshot } from '@/types/filterSnapshot'
import type { LaneEvent } from '@/types/laneEvent'

// What the app's other windows do, as this one sees it.

/** The message for a pick: a new one, or the main page's answer to a lane cover that opens. */
export const pick = (
  songId: string,
  difficulty: Difficulty,
  type: 'RESULT' | 'SYNC_RESULT' = 'RESULT',
): LaneEvent => ({ type, payload: { songId, difficulty } })

/** The message for the filters: the defaults, unless told otherwise. */
export const filters = (changed: Partial<FilterSnapshot> = {}): LaneEvent => ({
  type: 'SYNC_FILTER',
  payload: {
    difficulties: [],
    tags: [],
    albums: [],
    minRating: 1,
    maxRating: 19,
    includePaid: true,
    ...changed,
  },
})

const others: { channel: BroadcastChannel; heard: LaneEvent[] }[] = []

/** Another window with the app open. A message it hears and the test never expects fails the test. */
export function otherWindow() {
  const channel = new BroadcastChannel('ntrsv-lane')
  const heard: LaneEvent[] = []
  channel.onmessage = (event: MessageEvent<LaneEvent>) => heard.push(event.data)
  others.push({ channel, heard })
  return {
    /** Sends a message and waits until the app has dealt with it. */
    async post(event: LaneEvent) {
      // Channels hear a message in the order they were opened, so this one hears it after the app.
      const last = new BroadcastChannel('ntrsv-lane')
      const delivered = new Promise((resolve) => (last.onmessage = resolve))
      channel.postMessage(event)
      await delivered
      last.close()
      await settle()
    },
    /** Waits until exactly these messages have come in since the last call. */
    async hears(...events: LaneEvent[]) {
      await vi.waitFor(() => expect(heard).toEqual(events))
      heard.length = 0
    },
  }
}

/** Another window saves a song list, or removes it with null. */
export function changedElsewhere(songs: ReturnType<typeof songList> | null) {
  const key = 'ntrsv-songs-json-override'
  if (songs) localStorage.setItem(key, JSON.stringify(songs))
  else localStorage.removeItem(key)
  window.dispatchEvent(new StorageEvent('storage', { key }))
}

afterEach(async () => {
  await settle()
  const left = others.splice(0).flatMap(({ channel, heard }) => {
    channel.close()
    return heard
  })
  expect(left, 'Messages the test did not expect').toEqual([])
})
