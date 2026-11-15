<script setup lang="ts">
import { ref } from 'vue'

import { loadSongsFromFile, clearCustomSongs } from '@/services/songService'
import { useSongStore } from '@/stores/songStore'

const songs = useSongStore()
const bundledSongsUrl = import.meta.env.BASE_URL + 'songs.json'

const uploadError = ref<string | null>(null)
const overrideName = ref('')

async function onSongFileChange(event: Event) {
  uploadError.value = null
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]

  if (!file) return
  if (!file.name.toLowerCase().endsWith('.json')) {
    uploadError.value = 'Please upload a JSON file.'
    return
  }

  try {
    const loadedSongs = await loadSongsFromFile(file)
    songs.setSongs(loadedSongs, true)
    overrideName.value = file.name
  } catch (error: any) {
    uploadError.value = error?.message ?? 'Invalid song file.'
  }
}

async function resetToBundled() {
  clearCustomSongs()
  await songs.load()
  overrideName.value = ''
}
</script>

<template>
  <section class="flex flex-col gap-5">
    <div>
      <h3 class="text-lg font-bold">Song Import</h3>
      <p class="ink-soft mt-0.5 text-sm">Load custom datasets</p>
    </div>

    <!-- upload zone: input stays in the tab order -->
    <label
      class="rule-ink hover:bg-purple/10 focus-within:outline-charcoal dark:focus-within:outline-cream flex min-h-56 cursor-pointer flex-col items-center justify-center gap-3 border-2 border-dashed p-6 text-center transition-colors duration-150 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2"
    >
      <div class="i-ph-upload-simple text-purple-ink dark:text-purple-night text-3xl" />
      <span class="text-base font-bold">Upload JSON File</span>
      <span class="ink-soft text-sm">Select a valid songs.json dataset</span>
      <input
        type="file"
        accept=".json,application/json"
        class="sr-only"
        @change="onSongFileChange"
      />
    </label>

    <div class="rule flex items-end justify-between gap-3 border-t pt-4">
      <div class="flex min-w-0 flex-col gap-0.5">
        <span class="ink-soft text-xs font-semibold uppercase">Source</span>
        <span class="truncate text-sm font-medium">
          <template v-if="songs.isCustom">
            custom :
            <span class="text-purple-ink dark:text-purple-night">
              {{ overrideName || 'override.json' }}
            </span>
          </template>
          <template v-else>
            default :
            <a
              :href="bundledSongsUrl"
              target="_blank"
              class="focus text-purple-ink dark:text-purple-night underline underline-offset-3"
            >
              /songs.json
            </a>
          </template>
        </span>
      </div>

      <button
        type="button"
        class="focus press rule-ink hover:bg-charcoal/6 dark:hover:bg-cream/8 shrink-0 border-[1.5px] px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
        :disabled="!songs.isCustom"
        @click="resetToBundled"
      >
        Reset
      </button>
    </div>

    <p
      v-if="uploadError"
      role="alert"
      class="border-coral ink bg-coral/12 border-[1.5px] px-4 py-3 text-sm"
    >
      {{ uploadError }}
    </p>
  </section>
</template>
