<script setup lang="ts">
import FilterPanel from '@/components/randomizer/FilterPanel.vue'
import ResultPanel from '@/components/randomizer/ResultPanel.vue'
import { useLaneSync } from '@/composables/useLaneSync'
import { useRandomizerStore } from '@/stores/randomizerStore'

const randomizer = useRandomizerStore()
const lane = useLaneSync()

function randomize() {
  const pick = randomizer.randomize()
  if (pick) lane.emitSelection(pick)
  else lane.emitClear()
}
</script>

<template>
  <!-- DOM order = mobile order (result, filters, pinned Randomize); desktop places the button under the result -->
  <div
    class="flex flex-1 flex-col md:grid md:grid-cols-[minmax(0,1fr)_minmax(22rem,34rem)] md:grid-rows-[1fr_auto]"
  >
    <ResultPanel class="md:col-start-1 md:row-start-1 md:pr-10 md:pl-8 lg:pl-12" />

    <FilterPanel
      class="rule md:border-l-charcoal md:dark:border-l-cream md:col-start-2 md:row-span-2 md:row-start-1 md:border-l"
    />

    <div
      class="paper rule-ink sticky bottom-0 z-10 border-t-2 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:static md:col-start-1 md:row-start-2 md:border-t-0 md:pt-0 md:pr-10 md:pb-10 md:pl-8 lg:pl-12"
    >
      <button
        class="focus bg-gold hover:bg-gold/85 border-charcoal dark:border-cream flex h-14 w-full items-center justify-center gap-3 border-2 text-lg font-extrabold tracking-[0.04em] text-black uppercase transition-[background-color,transform] duration-150 ease-out active:translate-y-px motion-reduce:transition-none md:h-16"
        @click="randomize"
      >
        <div class="i-ph-shuffle-bold text-xl" />
        <span class="condensed text-xl">Randomize</span>
      </button>
    </div>
  </div>
</template>
