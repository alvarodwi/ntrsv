<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import { useSongStore } from '@/stores/songStore'
import type { Song } from '@/types/song'

const songs = useSongStore()

function getRandomSample<T>(arr: T[], size: number): T[] {
  const copy = [...arr]
  const result: T[] = []

  while (copy.length && result.length < size) {
    const index = Math.floor(Math.random() * copy.length)
    result.push(copy.splice(index, 1)[0])
  }

  return result
}

const previewSongs = ref<Song[]>([])
const previewSize = 3

function shufflePreview() {
  previewSongs.value = getRandomSample(songs.songs, previewSize)
}

watch(() => songs.songs, shufflePreview, { immediate: true })

const currentSongCount = computed(() => songs.songs.length)
</script>

<template>
  <section class="flex flex-col gap-5">
    <div class="flex items-end justify-between gap-3">
      <div>
        <h3 class="text-lg font-bold">Library Preview</h3>
        <p class="ink-soft mt-0.5 text-sm">Random sample from current dataset</p>
      </div>
      <button
        class="focus press rule-ink hover:bg-charcoal/6 dark:hover:bg-cream/8 flex items-center gap-2 border-[1.5px] px-4 py-2 text-sm font-semibold"
        @click="shufflePreview"
      >
        <div class="i-ph-shuffle-bold" />
        Shuffle
      </button>
    </div>

    <ul class="rule-ink border-t-2">
      <li v-for="song in previewSongs" :key="song.id" class="rule border-b py-4">
        <div class="flex items-baseline gap-2">
          <span class="min-w-0 truncate text-base font-bold">{{ song.title }}</span>
          <span
            class="border-charcoal/30 dark:border-cream/30 min-w-6 flex-1 -translate-y-1 border-b-2 border-dotted"
            aria-hidden="true"
          />
          <span class="text-purple-ink dark:text-purple-night shrink-0 text-sm font-bold">
            {{ song.album.code }}
          </span>
          <span class="text-coral-ink dark:text-coral shrink-0 text-sm font-semibold uppercase">
            {{ song.access }}
          </span>
        </div>
        <div class="ink-soft mt-1 truncate text-sm">{{ song.artists.join(', ') }}</div>
        <div class="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem] tabular-nums">
          <span v-for="(rating, diff) in song.charts" :key="diff">
            <span class="ink-soft">{{ diff }}</span>
            <span class="ml-1 font-bold">{{ rating }}</span>
          </span>
        </div>
      </li>
    </ul>

    <p class="ink-soft text-sm tabular-nums">
      Sample size: {{ previewSize }} out of {{ currentSongCount }} songs
    </p>
  </section>
</template>
