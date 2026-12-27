import { defineStore } from 'pinia'

import { loadSongs } from '@/services/songService'
import type { Song } from '@/types/song'

export const useSongStore = defineStore('songs', {
  state: () => ({
    songs: [] as Song[],
    isCustom: false,
    // label for a custom list set in this session (file name or 'edited'); not persisted
    sourceName: null as string | null,
  }),

  getters: {
    byId: (state) => {
      return (id: string) => state.songs.find((s) => s.id === id)
    },

    allTags: (state) =>
      [...new Set(state.songs.flatMap((s) => s.tags))].sort((a, b) => a.localeCompare(b)),

    allAlbums: (state) => [...new Map(state.songs.map((s) => [s.album.code, s.album])).values()],

    // Album codes with no free song in the active list.
    paidOnlyAlbums: (state) => {
      const withFree = new Set(
        state.songs.filter((s) => s.access === 'free').map((s) => s.album.code),
      )
      return new Set(state.songs.map((s) => s.album.code).filter((code) => !withFree.has(code)))
    },
  },

  actions: {
    setSongs(songs: Song[], isCustom: boolean) {
      this.songs = songs
      this.isCustom = isCustom
    },

    async load() {
      const { songs, isCustom } = await loadSongs()
      this.setSongs(songs, isCustom)
      this.sourceName = null
    },
  },
})
