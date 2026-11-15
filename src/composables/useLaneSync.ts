import { ref, watch } from 'vue'

import { laneChannel } from '@/services/channel'
import { useFilterStore } from '@/stores/filterStore'
import { useRandomizerStore } from '@/stores/randomizerStore'
import { useSongStore } from '@/stores/songStore'
import type { Difficulty } from '@/types/difficulty'
import type { FilterSnapshot } from '@/types/filterSnapshot'
import type { SongPick } from '@/types/songPick'

const selected = ref<SongPick | null>(null)

// JSON of the last snapshot applied from the channel; a matching local change is not re-broadcast.
let lastApplied = ''

function serializeFilter(filter: ReturnType<typeof useFilterStore>): FilterSnapshot {
  return {
    difficulties: [...filter.difficulties],
    tags: [...filter.tags],
    albums: [...filter.albums],
    minRating: filter.minRating,
    maxRating: filter.maxRating,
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
    laneChannel.onmessage = (event) => {
      const { type, payload } = event.data

      switch (type) {
        case 'RESULT':
        case 'SYNC_RESULT':
          apply(payload.songId, payload.difficulty)
          break

        case 'CLEAR_RESULT':
          selected.value = null
          break

        case 'REQUEST_STATE':
          syncState()
          break

        case 'SYNC_FILTER':
          applyFilter(payload)
          break
      }
    }

    watch(
      () => JSON.stringify(serializeFilter(filterStore)),
      (snapshot) => {
        randomizer.noMatch = false
        if (snapshot === lastApplied) return

        laneChannel.postMessage({ type: 'SYNC_FILTER', payload: JSON.parse(snapshot) })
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
      laneChannel.postMessage({
        type: 'SYNC_RESULT',
        payload: {
          songId: selected.value.song.id,
          difficulty: selected.value.difficulty,
        },
      })
    }

    laneChannel.postMessage({
      type: 'SYNC_FILTER',
      payload: serializeFilter(filterStore),
    })
  }

  function emitSelection(songId: string, difficulty: Difficulty) {
    const payload = { songId, difficulty }

    selected.value = {
      song: songStore.byId(songId)!,
      difficulty,
    }

    laneChannel.postMessage({
      type: 'RESULT',
      payload,
    })
  }

  function emitClear() {
    selected.value = null
    laneChannel.postMessage({ type: 'CLEAR_RESULT' })
  }

  function applyFilter(payload: FilterSnapshot) {
    lastApplied = JSON.stringify(payload)
    filterStore.difficulties = new Set(payload.difficulties)
    filterStore.tags = new Set(payload.tags)
    filterStore.albums = new Set(payload.albums)
    filterStore.minRating = payload.minRating
    filterStore.maxRating = payload.maxRating
  }

  return {
    selected,
    init,
    emitSelection,
    emitClear,
  }
}
