<script setup lang="ts">
import { MotionConfig } from 'motion-v'
import { onMounted } from 'vue'

import { useThemeStore } from '@/stores/themes'

const theme = useThemeStore()

onMounted(() => {
  theme.initTheme()
})
</script>

<template>
  <!-- 'user': motion-v drops transform animations when the OS asks for reduced motion -->
  <MotionConfig reduced-motion="user">
    <router-view />
  </MotionConfig>
</template>
