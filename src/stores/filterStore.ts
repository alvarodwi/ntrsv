import { defineStore } from 'pinia'

import { useSongStore } from '@/stores/songStore'
import type { Difficulty } from '@/types/difficulty'

export const RATING_MIN = 1
export const RATING_MAX = 19

function toggleSetValue<T>(set: Set<T>, value: T) {
  if (set.has(value)) {
    set.delete(value)
  } else {
    set.add(value)
  }
}

export const useFilterStore = defineStore('filters', {
  state: () => ({
    difficulties: new Set<Difficulty>(),
    tags: new Set<string>(),
    albums: new Set<string>(),
    includePaid: true,

    minRating: RATING_MIN,
    maxRating: RATING_MAX,
  }),

  getters: {
    hasActiveFilters: (state) =>
      state.difficulties.size > 0 ||
      state.tags.size > 0 ||
      state.albums.size > 0 ||
      state.minRating !== RATING_MIN ||
      state.maxRating !== RATING_MAX ||
      !state.includePaid,
  },

  actions: {
    toggleDifficulty(d: Difficulty) {
      toggleSetValue(this.difficulties, d)
    },

    toggleTag(tag: string) {
      toggleSetValue(this.tags, tag)
    },

    toggleAlbum(album: string) {
      toggleSetValue(this.albums, album)
    },

    setIncludePaid(v: boolean) {
      this.includePaid = v
      if (v) return
      for (const code of useSongStore().paidOnlyAlbums) this.albums.delete(code)
    },

    setMinRating(v: number) {
      this.minRating = v
      if (this.maxRating < v) this.maxRating = v
    },

    setMaxRating(v: number) {
      this.maxRating = v
      if (this.minRating > v) this.minRating = v
    },

    reset() {
      this.difficulties.clear()
      this.tags.clear()
      this.albums.clear()
      this.minRating = RATING_MIN
      this.maxRating = RATING_MAX
      this.includePaid = true
    },
  },
})
