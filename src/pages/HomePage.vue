<script setup lang="ts">
import { onMounted, ref } from 'vue'

import ConfigTab from '@/components/config/ConfigTab.vue'
import RandomizerTab from '@/components/randomizer/RandomizerTab.vue'
import { useLaneSync } from '@/composables/useLaneSync'
import { onCustomSongsChange } from '@/services/songService'
import { useSongStore } from '@/stores/songStore'
import { useThemeStore } from '@/stores/themes'

const activeTab = ref<'randomizer' | 'config'>('randomizer')

const songs = useSongStore()
const lane = useLaneSync()

onMounted(() => {
  lane.init()
  songs.load().catch((error: unknown) => console.error('Could not load the song list.', error))
  onCustomSongsChange(() => songs.load())
})

function openLaneCover() {
  const width = 640
  const height = 160

  const left = window.screenX + (window.outerWidth - width) / 2
  const top = window.screenY + 84

  window.open(
    import.meta.env.BASE_URL + '#/lane',
    'lane-cover',
    `width=${width},height=${height},left=${left},top=${top}`,
  )
}

const version = __APP_VERSION__
const theme = useThemeStore()

const tabBase =
  'focus press flex h-full items-center border-b-4 px-5 text-[0.9375rem] font-semibold transition-colors duration-150'
</script>

<template>
  <div class="paper ink flex min-h-dvh flex-col font-sans">
    <h1 class="sr-only">NIKKE Tracing the Stars Random Selector (NTRSV)</h1>

    <!-- desktop top bar -->
    <header
      class="rule-ink hidden h-16 grid-cols-[1fr_auto_1fr] items-center border-b-2 px-8 md:grid lg:px-12"
    >
      <div class="flex items-baseline gap-3">
        <span class="condensed text-[1.75rem] leading-none font-black">NTRSV</span>
        <span class="ink-soft hidden text-[0.8125rem] lg:inline">tracing the stars</span>
      </div>

      <nav class="flex h-16 self-stretch" aria-label="Main">
        <button
          :class="[
            tabBase,
            activeTab === 'randomizer'
              ? 'border-gold bg-gold/30 dark:bg-gold/12'
              : 'ink-soft hover:bg-gold/15 hover:text-charcoal dark:hover:text-cream border-transparent',
          ]"
          :aria-current="activeTab === 'randomizer' ? 'page' : undefined"
          @click="activeTab = 'randomizer'"
        >
          Randomizer
        </button>
        <button
          :class="[
            tabBase,
            activeTab === 'config'
              ? 'border-purple bg-purple/25'
              : 'ink-soft hover:bg-purple/15 hover:text-charcoal dark:hover:text-cream border-transparent',
          ]"
          :aria-current="activeTab === 'config' ? 'page' : undefined"
          @click="activeTab = 'config'"
        >
          Config
        </button>
      </nav>

      <div class="flex items-center justify-end gap-2">
        <button
          class="focus press rule-ink hover:bg-charcoal/6 dark:hover:bg-cream/8 h-9 border-[1.5px] px-4 text-sm font-semibold"
          @click="openLaneCover"
        >
          Use Lane Cover
        </button>
        <button
          class="focus press rule-ink hover:bg-charcoal/6 dark:hover:bg-cream/8 grid h-9 w-9 place-items-center border-[1.5px]"
          :aria-label="theme.theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'"
          @click="theme.toggleTheme()"
        >
          <div v-if="theme.theme === 'light'" class="i-ph-sun text-lg" />
          <div v-else class="i-ph-moon text-lg" />
        </button>
      </div>
    </header>

    <!-- mobile header -->
    <header class="rule-ink flex items-center justify-between gap-4 border-b-2 px-4 py-3 md:hidden">
      <div>
        <div class="condensed text-2xl leading-none font-black">NTRSV</div>
        <p class="ink-soft mt-1 text-[0.8125rem] leading-snug">
          Nikke Tracing the Stars Random Selector
          <span class="text-purple-ink dark:text-purple-night tabular-nums">v{{ version }}</span>
        </p>
      </div>
      <button
        class="focus press rule-ink grid h-10 w-10 shrink-0 place-items-center border-[1.5px]"
        :aria-label="theme.theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'"
        @click="theme.toggleTheme()"
      >
        <div v-if="theme.theme === 'light'" class="i-ph-sun text-lg" />
        <div v-else class="i-ph-moon text-lg" />
      </button>
    </header>

    <main class="flex flex-1 flex-col">
      <RandomizerTab v-if="activeTab === 'randomizer'" />
      <ConfigTab v-else />
    </main>

    <footer class="rule ink-soft border-t px-4 py-3 text-center text-xs md:px-12 md:text-left">
      Nikke Tracing the Stars Random Selector <span class="tabular-nums">v{{ version }}</span>
    </footer>
  </div>
</template>
