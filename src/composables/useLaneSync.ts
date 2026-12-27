import { ref, watch } from 'vue'

import { onLaneEvent, postLaneEvent } from '@/services/channel'
import { useFilterStore } from '@/stores/filterStore'
import { useRandomizerStore } from '@/stores/randomizerStore'
import { useSongStore } from '@/stores/songStore'
import type { Candidate } from '@/types/candidate'
import type { Difficulty } from '@/types/difficulty'
import type { FilterSnapshot } from '@/types/filterSnapshot'

const selected = ref<Candidate | null>(null)

// JSON of the last snapshot applied from the channel; a matching local change is not re-broadcast.
let lastApplied = ''

function serializeFilter(filter: ReturnType<typeof useFilterStore>): FilterSnapshot {
  return {
    difficulties: [...filter.difficulties],
    tags: [...filter.tags],
    albums: [...filter.albums],
    minRating: filter.minRating,
    maxRating: filter.maxRating,
    includePaid: filter.includePaid,
  }
}

export function useLaneSync() {
  const songStore = useSongStore()
  const filterStore = useFilterStore()
  const randomizer = useRandomizerStore()

  function apply(songId: string, difficulty: Difficulty) {
    const song = songStore.byId(songId)
    if (!song) return

    selected.value = { song, difficulty }
    randomizer.noMatch = false
  }

  // Call once per page.
  function init() {
    onLaneEvent((event) => {
      switch (event.type) {
        case 'RESULT':
        case 'SYNC_RESULT':
          apply(event.payload.songId, event.payload.difficulty)
          break

        case 'CLEAR_RESULT':
          selected.value = null
          break

        case 'REQUEST_STATE':
          syncState()
          break

        case 'SYNC_FILTER':
          applyFilter(event.payload)
          break
      }
    })

    watch(
      () => JSON.stringify(serializeFilter(filterStore)),
      (snapshot) => {
        randomizer.noMatch = false
        if (snapshot === lastApplied) return

        // The filters have moved on, so a later return to that snapshot is a change to send.
        lastApplied = ''
        postLaneEvent({ type: 'SYNC_FILTER', payload: JSON.parse(snapshot) })
      },
    )

    watch(
      () => songStore.songs,
      () => {
        if (!selected.value) return
        const song = songStore.byId(selected.value.song.id)
        selected.value = song ? { song, difficulty: selected.value.difficulty } : null
      },
    )
  }

  function syncState() {
    if (selected.value) {
      postLaneEvent({
        type: 'SYNC_RESULT',
        payload: {
          songId: selected.value.song.id,
          difficulty: selected.value.difficulty,
        },
      })
    }

    postLaneEvent({
      type: 'SYNC_FILTER',
      payload: serializeFilter(filterStore),
    })
  }

  function emitSelection(pick: Candidate) {
    selected.value = pick
    postLaneEvent({
      type: 'RESULT',
      payload: { songId: pick.song.id, difficulty: pick.difficulty },
    })
  }

  function emitClear() {
    selected.value = null
    postLaneEvent({ type: 'CLEAR_RESULT' })
  }

  function applyFilter(payload: FilterSnapshot) {
    lastApplied = JSON.stringify(payload)
    filterStore.difficulties = new Set(payload.difficulties)
    filterStore.tags = new Set(payload.tags)
    filterStore.albums = new Set(payload.albums)
    filterStore.minRating = payload.minRating
    filterStore.maxRating = payload.maxRating
    filterStore.includePaid = payload.includePaid
  }

  return {
    selected,
    init,
    emitSelection,
    emitClear,
  }
}
