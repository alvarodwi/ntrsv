<script setup lang="ts">
import SongsPreviewPanel from '@/components/config/SongPreviewPanel.vue'
import SongsUploadPanel from '@/components/config/SongUploadPanel.vue'
</script>

<template>
  <div class="flex flex-1 flex-col px-4 py-10 md:px-8 lg:px-12">
    <div class="rule-ink border-b-2 pb-5">
      <h2 class="condensed text-5xl leading-none font-black">Song Database</h2>
      <p class="ink-soft mt-3 max-w-xl text-base">
        Upload, preview, and manage your local song data used by the randomizer.
      </p>
    </div>

    <div class="grid flex-1 grid-cols-1 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <SongsUploadPanel class="rule pt-6 pb-8 lg:border-r lg:pr-10" />
      <SongsPreviewPanel class="pt-6 pb-8 lg:pl-10" />
    </div>
  </div>
</template>
