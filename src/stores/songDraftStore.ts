import { StorageSerializers, useStorage } from '@vueuse/core'
import { defineStore } from 'pinia'
import { computed } from 'vue'

import { normalizeSongs, setCustomSongs, toSongsJson, validateSongs } from '@/services/songService'
import { useSongStore } from '@/stores/songStore'
import type { DraftSong } from '@/types/song'

export type DraftRow = {
  /** stable v-for key; titles (and so IDs) change while editing */
  key: string
  /** the song's ID when the draft started, null for added rows */
  baseId: string | null
  /** the entry as it will be saved: never holds `id`, may be invalid while drafting */
  song: DraftSong
}

type Draft = { rows: DraftRow[]; origin: string | null }

type DiffSong = DraftSong & { id: string }

export type DraftDiff = { added: DiffSong[]; changed: DiffSong[]; removed: DiffSong[] }

const DRAFT_KEY = 'ntrsv-songs-draft'

const toRaw = (song: DraftSong): DraftSong => {
  const copy = JSON.parse(JSON.stringify(song)) as DraftSong
  delete copy.id
  return copy
}

const songJson = (song: DraftSong) => toSongsJson([song])

export const useSongDraftStore = defineStore('songDraft', () => {
  const songStore = useSongStore()

  // A separate key from the override, so saving the draft never reloads other windows.
  const stored = useStorage<Draft | null>(DRAFT_KEY, null, localStorage, {
    serializer: StorageSerializers.object,
  })

  const draft = computed(() => {
    const value = stored.value
    return value && Array.isArray(value.rows) ? value : null
  })

  const rows = computed(() => draft.value?.rows ?? [])
  const origin = computed(() => draft.value?.origin ?? null)
  const isDrafting = computed(() => draft.value !== null)
  const songs = computed(() => rows.value.map((row) => row.song))

  const isDirty = computed(
    () => isDrafting.value && toSongsJson(songs.value) !== toSongsJson(songStore.songs),
  )

  function open(raw: DraftSong[], baseIds: (string | null)[], from: string | null) {
    stored.value = {
      origin: from,
      rows: raw.map((song, i) => ({ key: crypto.randomUUID(), baseId: baseIds[i], song })),
    }
  }

  function start() {
    const active = [...songStore.songs].sort((a, b) => a.sortNumber - b.sortNumber)
    open(
      active.map(toRaw),
      active.map((song) => song.id),
      null,
    )
  }

  // File order is kept so "Song N" in errors matches the file.
  function startFrom(raw: DraftSong[], fileName: string) {
    open(
      raw.map(toRaw),
      normalizeSongs(raw).map((song) => song.id),
      fileName,
    )
  }

  // A pack is one free song plus paid ones, so the first added row is free and the rest paid.
  function addRows(count: number) {
    if (!draft.value) return
    const numbers = rows.value
      .map((row) => row.song.sortNumber)
      .filter((n): n is number => Number.isInteger(n))
    const next = numbers.length ? Math.max(...numbers) + 1 : 1
    for (let i = 0; i < count; i++) {
      draft.value.rows.push({
        key: crypto.randomUUID(),
        baseId: null,
        song: {
          title: '',
          artists: [],
          album: { name: '', code: '' },
          access: i === 0 ? 'free' : 'paid',
          charts: { CASUAL: null, NORMAL: null, HARD: null, EXPERT: null },
          sortNumber: next + i,
          tags: [],
        },
      })
    }
  }

  function deleteRow(key: string) {
    if (!draft.value) return
    draft.value.rows = draft.value.rows.filter((row) => row.key !== key)
  }

  function discard() {
    stored.value = null
  }

  /** Validation error for the whole draft, or null when it can be applied. */
  function check(): { message: string; row: number | null } | null {
    try {
      validateSongs(songs.value)
      return null
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      const match = /^Song (\d+):/.exec(message)
      return { message, row: match ? Number(match[1]) - 1 : null }
    }
  }

  // Matched by ID, so a renamed song reads as removed + added: its ID does change.
  function diff(): DraftDiff {
    const next = normalizeSongs(songs.value)
    const nextById = new Map(next.map((song) => [song.id, song]))
    const prevById = new Map(songStore.songs.map((song) => [song.id, song]))

    return {
      added: next.filter((song) => !prevById.has(song.id)),
      changed: next.filter((song) => {
        const prev = prevById.get(song.id)
        return prev !== undefined && songJson(prev) !== songJson(song)
      }),
      removed: songStore.songs.filter((song) => !nextById.has(song.id)),
    }
  }

  function apply() {
    const applied = setCustomSongs(songs.value)
    songStore.setSongs(applied, true)
    songStore.sourceName = origin.value ?? 'edited'
    stored.value = null
  }

  return {
    rows,
    origin,
    songs,
    isDrafting,
    isDirty,
    start,
    startFrom,
    addRows,
    deleteRow,
    discard,
    check,
    diff,
    apply,
  }
})
