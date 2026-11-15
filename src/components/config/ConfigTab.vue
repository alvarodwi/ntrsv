<script setup lang="ts">
import SongTable from '@/components/config/SongTable.vue'
</script>

<template>
  <div class="flex flex-1 flex-col px-4 py-10 md:px-8 lg:px-12">
    <div class="pb-5">
      <h2 class="condensed text-5xl leading-none font-black">Song Database</h2>
      <p class="ink-soft mt-3 max-w-xl text-base">
        Browse, edit or import the song list the randomizer uses.
      </p>
    </div>

    <SongTable />
  </div>
</template>
