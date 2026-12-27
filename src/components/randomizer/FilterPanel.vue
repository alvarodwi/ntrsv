<script setup lang="ts">
import FilterSection from '@/components/randomizer/FilterSection.vue'
import { RATING_MAX, RATING_MIN, useFilterStore } from '@/stores/filterStore'
import { useSongStore } from '@/stores/songStore'
import { DifficultyList, type Difficulty } from '@/types/difficulty'
import { albumNoteClasses } from '@/utils/albumNoteClasses'
import { difficultyClasses } from '@/utils/difficultyClasses'

const songs = useSongStore()
const filter = useFilterStore()

// track position of a rating, for the purple min..max span drawn on both sliders
const ratingPct = (r: number) => `${((r - RATING_MIN) / (RATING_MAX - RATING_MIN)) * 100}%`

const albumDisabled = (code: string) => !filter.includePaid && songs.paidOnlyAlbums.has(code)

const difficultyFilterClass = (diff: Difficulty) => {
  const c = difficultyClasses[diff]
  return filter.difficulties.has(diff) ? c.fill : c.filterOff
}

// selected toggles are inked; gold stays reserved for Randomize
const toggleBase =
  'focus press border px-3 py-1.5 text-[0.8125rem] transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-40'
const toggleOn =
  'border-charcoal bg-charcoal text-cream dark:border-cream dark:bg-cream dark:text-charcoal'
const toggleOff = 'rule hover:bg-charcoal/6 dark:hover:bg-cream/8'
</script>

<template>
  <section
    class="relative grid grid-cols-1 px-4 md:grid-cols-[minmax(0,1fr)_2.75rem] md:pr-0 md:pl-8"
    aria-label="Filters"
  >
    <button
      v-if="filter.hasActiveFilters"
      class="focus ink-soft hover:text-charcoal dark:hover:text-cream absolute top-4 right-4 z-10 flex items-center gap-1.5 px-1 py-1 text-[0.8125rem] font-semibold underline decoration-1 underline-offset-4 md:right-[4.25rem]"
      @click="filter.reset()"
    >
      <div class="i-ph-arrow-counter-clockwise" />
      Reset filters
    </button>

    <!-- Difficulty -->
    <FilterSection title="Difficulty" class="md:col-start-1 md:pr-8">
      <div class="rule-ink grid grid-cols-4 border-[1.5px]">
        <button
          v-for="d in DifficultyList"
          :key="d"
          class="focus press rule-ink border-l-[1.5px] py-2.5 text-[0.75rem] font-bold tracking-[0.04em] transition-colors duration-150 first:border-l-0 sm:text-[0.8125rem]"
          :class="difficultyFilterClass(d)"
          :aria-pressed="filter.difficulties.has(d)"
          @click="filter.toggleDifficulty(d)"
        >
          {{ d }}
        </button>
      </div>
      <p class="ink-soft mt-2 text-xs">None selected means every difficulty.</p>
    </FilterSection>

    <!-- Rating -->
    <FilterSection title="Rating" class="md:col-start-1 md:pr-8">
      <template #meta>
        <span class="condensed text-2xl leading-none font-extrabold tabular-nums">
          {{ filter.minRating }} – {{ filter.maxRating }}
        </span>
      </template>
      <div
        class="flex flex-col gap-3"
        :style="{ '--lo': ratingPct(filter.minRating), '--hi': ratingPct(filter.maxRating) }"
      >
        <label class="flex items-center gap-3">
          <span class="ink-soft w-9 text-xs font-semibold uppercase">Min</span>
          <input
            :value="filter.minRating"
            type="range"
            :min="RATING_MIN"
            :max="RATING_MAX"
            class="focus accent-purple w-full"
            @input="filter.setMinRating(Number(($event.target as HTMLInputElement).value))"
          />
          <span class="w-6 text-right text-sm font-bold tabular-nums">{{ filter.minRating }}</span>
        </label>
        <label class="flex items-center gap-3">
          <span class="ink-soft w-9 text-xs font-semibold uppercase">Max</span>
          <input
            :value="filter.maxRating"
            type="range"
            :min="RATING_MIN"
            :max="RATING_MAX"
            class="focus accent-purple w-full"
            @input="filter.setMaxRating(Number(($event.target as HTMLInputElement).value))"
          />
          <span class="w-6 text-right text-sm font-bold tabular-nums">{{ filter.maxRating }}</span>
        </label>
      </div>
    </FilterSection>

    <!-- Access -->
    <FilterSection title="Access" class="md:col-start-1 md:pr-8">
      <div class="flex flex-wrap gap-2">
        <!-- FREE is always included -->
        <button
          class="cursor-default border px-3 py-1.5 text-[0.8125rem]"
          :class="toggleOn"
          aria-pressed="true"
          aria-disabled="true"
          title="Free songs are always included"
        >
          FREE
        </button>
        <button
          :class="[toggleBase, filter.includePaid ? 'border-coral bg-coral text-black' : toggleOff]"
          :aria-pressed="filter.includePaid"
          @click="filter.setIncludePaid(!filter.includePaid)"
        >
          PAID
        </button>
      </div>
    </FilterSection>

    <!-- Albums: thumb-index tabs (horizontal row on mobile, page-edge strip on desktop) -->
    <section
      class="rule border-b py-5 md:col-start-2 md:row-span-5 md:row-start-1 md:border-b-0 md:py-0"
      aria-labelledby="albums-heading"
    >
      <h3
        id="albums-heading"
        class="md:ink-soft mb-3 text-[0.8125rem] font-bold tracking-[0.06em] uppercase md:mt-8 md:mb-2 md:ml-2 md:text-[0.6875rem] md:[writing-mode:vertical-rl]"
      >
        Albums
      </h3>
      <div
        class="rule-ink flex [scrollbar-width:none] gap-1 overflow-x-auto border-b-2 pt-1 md:sticky md:top-0 md:max-h-dvh md:flex-col md:gap-px md:overflow-x-visible md:overflow-y-auto md:border-b-0"
      >
        <button
          v-for="(album, i) in songs.allAlbums"
          :key="album.code"
          class="focus text-charcoal shrink-0 border-[1.5px] border-b-0 px-3 py-2 text-[0.75rem] font-bold tracking-[0.03em] whitespace-nowrap transition-[background-color,transform,margin] duration-150 ease-out hover:brightness-97 disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none md:min-h-16 md:border-b-[1.5px] md:px-0 md:py-3 md:[writing-mode:vertical-rl]"
          :class="
            filter.albums.has(album.code)
              ? [
                  albumNoteClasses(i).strong,
                  'border-charcoal dark:border-cream -translate-y-0.5 md:translate-y-0',
                ]
              : [albumNoteClasses(i).pale, 'border-transparent md:ml-2']
          "
          :title="album.name"
          :aria-pressed="filter.albums.has(album.code)"
          :disabled="albumDisabled(album.code)"
          @click="filter.toggleAlbum(album.code)"
        >
          {{ album.code }}
        </button>
      </div>
    </section>

    <!-- Tags -->
    <FilterSection title="Tags" class="border-b-0 md:col-start-1 md:pr-8">
      <div class="flex flex-wrap gap-2">
        <button
          v-for="tag in songs.allTags"
          :key="tag"
          :class="[toggleBase, filter.tags.has(tag) ? toggleOn : toggleOff]"
          :aria-pressed="filter.tags.has(tag)"
          @click="filter.toggleTag(tag)"
        >
          {{ tag }}
        </button>
      </div>
    </FilterSection>
  </section>
</template>
