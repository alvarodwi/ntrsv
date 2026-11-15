<script setup lang="ts">
import { motion } from 'motion-v'

import { useLaneSync } from '@/composables/useLaneSync'
import { useRandomizerStore } from '@/stores/randomizerStore'
import { difficultyClasses } from '@/utils/difficultyClasses'

const lane = useLaneSync()
const randomizer = useRandomizerStore()
</script>

<template>
  <section class="flex flex-col justify-end px-4 pt-8 pb-6 md:pt-12" aria-live="polite">
    <!-- EMPTY / NO MATCH -->
    <div v-if="!lane.selected.value" class="rule-ink border-t-2 pt-5">
      <div class="condensed text-[clamp(3rem,9vw,6rem)] leading-[0.9] font-black">
        {{ randomizer.noMatch ? 'No matches' : 'Ready to Randomize' }}
      </div>
      <p class="ink-soft mt-4 max-w-[40ch] text-base">
        {{
          randomizer.noMatch
            ? 'No charts match the current filters. Try widening them.'
            : 'Press randomize to generate a chart'
        }}
      </p>
    </div>

    <!-- RESULT -->
    <motion.div
      v-else
      :key="`${lane.selected.value.song.id}-${lane.selected.value.difficulty}`"
      :initial="{ opacity: 0, y: 6 }"
      :animate="{ opacity: 1, y: 0 }"
      :transition="{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }"
      class="rule-ink border-t-2 pt-4"
    >
      <!-- rating: the one headline -->
      <div class="flex items-end gap-4 md:gap-6">
        <div
          class="condensed text-[clamp(7rem,20vw,16rem)] leading-[0.78] font-black tracking-[-0.02em] tabular-nums"
          :class="difficultyClasses[lane.selected.value.difficulty].display"
        >
          {{ lane.selected.value.song.charts[lane.selected.value.difficulty] }}
        </div>
        <div
          class="condensed pb-2 text-2xl font-extrabold md:text-3xl"
          :class="difficultyClasses[lane.selected.value.difficulty].display"
        >
          {{ lane.selected.value.difficulty }}
        </div>
      </div>

      <h2
        class="mt-6 text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.02] font-extrabold text-balance [font-stretch:85%]"
      >
        {{ lane.selected.value.song.title }}
      </h2>

      <!-- songbook leaders -->
      <div class="mt-4 flex flex-col gap-1.5 text-base">
        <div class="flex items-baseline gap-2">
          <span class="min-w-0 truncate font-semibold">
            {{ lane.selected.value.song.artists.join(', ') }}
          </span>
          <span
            class="border-charcoal/35 dark:border-cream/35 min-w-6 flex-1 -translate-y-1 border-b-2 border-dotted"
            aria-hidden="true"
          />
          <span class="text-purple-ink dark:text-purple-night shrink-0 font-bold tabular-nums">
            {{ lane.selected.value.song.album.code }}
          </span>
        </div>
        <div class="ink-soft flex items-baseline gap-2">
          <span class="min-w-0 truncate">{{ lane.selected.value.song.album.name }}</span>
          <span
            class="border-charcoal/20 dark:border-cream/20 min-w-6 flex-1 -translate-y-1 border-b-2 border-dotted"
            aria-hidden="true"
          />
          <span class="shrink-0 uppercase">{{ lane.selected.value.song.access }}</span>
        </div>
      </div>

      <!-- all charts on one ruled baseline -->
      <ul class="rule-ink mt-6 grid grid-cols-4 border-y-2">
        <li
          v-for="(rating, diff) in lane.selected.value.song.charts"
          :key="diff"
          class="rule relative flex flex-col justify-between gap-1 border-l px-2 pt-2 pb-2.5 first:border-l-0 sm:flex-row sm:items-baseline sm:px-3"
          :class="
            diff === lane.selected.value.difficulty
              ? [difficultyClasses[diff].tint, difficultyClasses[diff].text]
              : ''
          "
        >
          <span class="text-[0.75rem] font-bold tracking-[0.05em] sm:text-[0.8125rem]">
            {{ diff }}
            <span
              v-if="diff === lane.selected.value.difficulty"
              class="mt-0.5 block text-[0.6875rem] font-semibold tracking-normal lowercase"
            >
              selected
            </span>
          </span>
          <span class="condensed text-3xl leading-none font-extrabold tabular-nums md:text-4xl">
            {{ rating }}
          </span>
          <span
            v-if="diff === lane.selected.value.difficulty"
            class="absolute inset-x-0 bottom-0 h-1"
            :class="difficultyClasses[diff].band"
            aria-hidden="true"
          />
        </li>
      </ul>
    </motion.div>
  </section>
</template>
