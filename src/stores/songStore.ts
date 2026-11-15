import { defineStore } from 'pinia'

import { loadSongs } from '@/services/songService'
import type { Song } from '@/types/song'

export const useSongStore = defineStore('songs', {
  state: () => ({
    songs: [] as Song[],
    isCustom: false,
  }),

  getters: {
    byId: (state) => {
      return (id: string) => state.songs.find((s) => s.id === id)
    },

    allTags: (state) => [...new Set(state.songs.flatMap((s) => s.tags))].sort(),

    allAlbums: (state) => [...new Map(state.songs.map((s) => [s.album.code, s.album])).values()],
  },

  actions: {
    setSongs(songs: Song[], isCustom: boolean) {
      this.songs = songs
      this.isCustom = isCustom
    },

    async load() {
      const { songs, isCustom } = await loadSongs()
      this.setSongs(songs, isCustom)
    },
  },
})
