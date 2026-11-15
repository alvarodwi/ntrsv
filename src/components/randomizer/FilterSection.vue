<!-- components/FilterSection.vue -->
<script setup lang="ts">
defineProps<{ title: string }>()
</script>

<template>
  <section class="rule border-b py-5">
    <div class="mb-3 flex items-baseline justify-between gap-3">
      <h3 class="text-[0.8125rem] font-bold tracking-[0.06em] uppercase">{{ title }}</h3>
      <slot name="meta" />
    </div>
    <slot />
  </section>
</template>
