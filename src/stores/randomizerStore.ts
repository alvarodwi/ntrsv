import { defineStore } from 'pinia'

import { useFilterStore } from '@/stores/filterStore'
import { useSongStore } from '@/stores/songStore'
import type { Candidate } from '@/types/candidate'
import type { Difficulty } from '@/types/difficulty'

export const useRandomizerStore = defineStore('randomizer', {
  state: () => ({
    noMatch: false,
  }),

  actions: {
    getCandidates(): Candidate[] {
      const songStore = useSongStore()
      const filter = useFilterStore()

      const songs = songStore.songs

      return songs.flatMap((song) => {
        if (!filter.includePaid && song.access !== 'free') return []

        // album filter
        const albumPass = filter.albums.size === 0 || filter.albums.has(song.album.code)

        if (!albumPass) return []

        // tag filter
        const tagPass = filter.tags.size === 0 || song.tags.some((t) => filter.tags.has(t))

        if (!tagPass) return []

        return Object.entries(song.charts)
          .map(([diff, rating]) => ({
            diff: diff as Difficulty,
            rating: rating as number,
          }))
          .filter(({ diff, rating }) => {
            const difficultyPass = filter.difficulties.size === 0 || filter.difficulties.has(diff)

            const ratingPass = rating >= filter.minRating && rating <= filter.maxRating

            return difficultyPass && ratingPass
          })
          .map(({ diff }) => ({
            song,
            difficulty: diff,
          }))
      })
    },

    randomize(): Candidate | null {
      const candidates = this.getCandidates()
      this.noMatch = !candidates.length
      if (this.noMatch) return null

      return candidates[Math.floor(Math.random() * candidates.length)]
    },
  },
})
