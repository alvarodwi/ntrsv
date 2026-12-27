<script setup lang="ts">
import { motion } from 'motion-v'
import { onMounted } from 'vue'

import { useLaneSync } from '@/composables/useLaneSync'
import { postLaneEvent } from '@/services/channel'
import { onCustomSongsChange } from '@/services/songService'
import { useRandomizerStore } from '@/stores/randomizerStore'
import { useSongStore } from '@/stores/songStore'
import { difficultyClasses } from '@/utils/difficultyClasses'

const songs = useSongStore()
const randomizer = useRandomizerStore()

const lane = useLaneSync()

onMounted(async () => {
  await songs.load()
  lane.init()
  onCustomSongsChange(() => songs.load())

  postLaneEvent({ type: 'REQUEST_STATE' })
})

function randomize() {
  const pick = randomizer.randomize()
  if (pick) lane.emitSelection(pick)
}
</script>

<template>
  <!-- always opaque: the body is what hides the notes -->
  <div
    class="bg-lane text-cream relative flex h-screen flex-col justify-end overflow-hidden p-3 font-sans"
  >
    <!-- standby -->
    <motion.div
      v-if="!lane.selected.value"
      :animate="{ opacity: [0.6, 1, 0.6] }"
      :transition="{ duration: 4, repeat: Infinity, ease: 'easeInOut' }"
      class="border-cream/25 border-t-2 pt-3 pb-1"
    >
      <div class="condensed text-3xl leading-none font-black">Standing By</div>
      <p class="text-cream/75 mt-1.5 text-sm">Randomize from the main window</p>
    </motion.div>

    <!-- active -->
    <motion.div
      v-else
      :key="`${lane.selected.value.song.id}-${lane.selected.value.difficulty}`"
      :initial="{ opacity: 0, y: 4 }"
      :animate="{ opacity: 1, y: 0 }"
      :transition="{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }"
    >
      <div
        class="h-1.5 w-full"
        :class="difficultyClasses[lane.selected.value.difficulty].band"
        aria-hidden="true"
      />

      <div class="flex items-end gap-4 pt-2.5">
        <div
          class="condensed text-[4.5rem] leading-[0.8] font-black tabular-nums"
          :class="difficultyClasses[lane.selected.value.difficulty].laneText"
        >
          {{ lane.selected.value.song.charts[lane.selected.value.difficulty] }}
        </div>

        <div class="min-w-0 flex-1">
          <div class="flex items-baseline gap-2 text-[0.6875rem] font-bold tracking-[0.06em]">
            <span :class="difficultyClasses[lane.selected.value.difficulty].laneText">
              {{ lane.selected.value.difficulty }}
            </span>
            <span class="text-cream/75 truncate">{{ lane.selected.value.song.album.code }}</span>
          </div>
          <div class="truncate text-xl leading-tight font-extrabold [font-stretch:85%]">
            {{ lane.selected.value.song.title }}
          </div>
          <div class="text-cream/75 truncate text-xs">
            {{ lane.selected.value.song.artists.join(', ') }}
          </div>
        </div>

        <div class="flex shrink-0 flex-col items-end gap-1">
          <span
            v-if="randomizer.noMatch"
            class="text-cream/75 max-w-40 text-right text-[0.6875rem]"
          >
            No charts match the current filters
          </span>
          <button
            class="focus focus-visible:outline-cream bg-gold hover:bg-gold/85 flex items-center gap-1.5 px-4 py-2 text-[0.8125rem] font-extrabold tracking-[0.04em] text-black uppercase transition-[background-color,transform] duration-150 ease-out active:translate-y-px motion-reduce:transition-none"
            @click="randomize"
          >
            <div class="i-ph-shuffle-bold text-sm" />
            Randomize
          </button>
        </div>
      </div>
    </motion.div>
  </div>
</template>
